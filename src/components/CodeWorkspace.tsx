import React, { useState } from 'react';
import { FileCode, FileText, Check, Copy } from 'lucide-react';
import { CodeFile } from '../types';
import { useLanguage } from '../LanguageContext';

const INITIAL_CODE_FILES = (t: any): CodeFile[] => [
  {
    name: 'Claim.cs',
    language: 'csharp',
    path: 'ClaimSystem.Api/Models/Claim.cs',
    description: 'Defines the root billing and administrative transactional payload for clinical and insurance processing.',
    content: `using System;
using System.Collections.Generic;

namespace ClaimSystem.Api.Models
{
    public class Claim
    {
        public string ClaimId { get; set; } = string.Empty;
        public string PatientId { get; set; } = string.Empty;
        public string PatientName { get; set; } = string.Empty;
        public int InsuranceTypeId { get; set; } // 1 = NHSO, 2 = SSO, 3 = CSMBS
        public DateTime AdmissionDate { get; set; }
        public DateTime DischargeDate { get; set; }
        public List<Diagnosis> Diagnoses { get; set; } = new();
        public List<ChargeItem> ChargeItems { get; set; } = new();
        public decimal TotalClaimAmount { get; set; }
    }
}`
  },
  {
    name: 'ClaimValidationService.cs',
    language: 'csharp',
    path: 'ClaimSystem.Api/Services/ClaimValidationService.cs',
    description: 'Validates claims against insurance rule contracts (Rule 1: Primary Diagnosis constraint, Rule 2: NHSO "A-EXCLUDE" contract exclusions).',
    content: `using System;
using System.Collections.Generic;
using System.Linq;
using ClaimSystem.Api.Models;

namespace ClaimSystem.Api.Services
{
    public class ClaimValidationService : IClaimValidationService
    {
        public ValidationResult ValidateClaim(Claim claim)
        {
            var result = new ValidationResult();

            if (claim == null)
            {
                result.IsValid = false;
                result.Errors.Add("Claim cannot be null.");
                return result;
            }

            // Rule 1: Reject the claim if no Primary Diagnosis (IsPrimary = true) is found
            bool hasPrimaryDiagnosis = claim.Diagnoses != null && claim.Diagnoses.Any(d => d.IsPrimary);
            if (!hasPrimaryDiagnosis)
            {
                result.Errors.Add("Rule 1 Violation: Claim must have exactly one Primary Diagnosis (IsPrimary = true). None found.");
            }
            else if (claim.Diagnoses!.Count(d => d.IsPrimary) > 1)
            {
                result.Errors.Add("Rule 1 Violation: Claim has multiple Primary Diagnoses. Only one Primary Diagnosis is allowed.");
            }

            // Rule 2: Reject specific items (e.g., ItemCode starting with \\"A-EXCLUDE\\") if the InsuranceTypeId is 1 (NHSO)
            if (claim.InsuranceTypeId == 1 && claim.ChargeItems != null)
            {
                var excludedItems = claim.ChargeItems
                    .Where(item => !string.IsNullOrEmpty(item.ItemCode) && item.ItemCode.StartsWith("A-EXCLUDE", StringComparison.OrdinalIgnoreCase))
                    .Select(item => item.ItemCode)
                    .ToList();

                if (excludedItems.Any())
                {
                    result.RejectedItemCodes.AddRange(excludedItems);
                    foreach (var code in excludedItems)
                    {
                        result.Errors.Add($"Rule 2 Violation: Item code '{code}' is explicitly excluded for NHSO insurance (InsuranceTypeId: 1).");
                    }
                }
            }

            result.IsValid = result.Errors.Count == 0;
            return result;
        }
    }
}`
  },
  {
    name: 'ClaimSubmissionPublisher.cs',
    language: 'csharp',
    path: 'ClaimSystem.Api/Services/ClaimSubmissionPublisher.cs',
    description: 'Implements a non-blocking background ThreadPool task publisher using RabbitMQ.Client to route valid claims.',
    content: `using System;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using ClaimSystem.Api.Models;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using RabbitMQ.Client;

namespace ClaimSystem.Api.Services
{
    public class ClaimSubmissionPublisher : IClaimSubmissionPublisher, IDisposable
    {
        private readonly IConnection? _connection;
        private readonly IModel? _channel;
        private readonly string _queueName = "claim_submission_queue";
        private readonly ILogger<ClaimSubmissionPublisher> _logger;

        public ClaimSubmissionPublisher(IConfiguration configuration, ILogger<ClaimSubmissionPublisher> logger)
        {
            _logger = logger;
            try
            {
                var factory = new ConnectionFactory()
                {
                    HostName = configuration["RabbitMQ:HostName"] ?? "localhost",
                    UserName = configuration["RabbitMQ:UserName"] ?? "guest",
                    Password = configuration["RabbitMQ:Password"] ?? "guest",
                    Port = int.TryParse(configuration["RabbitMQ:Port"], out var port) ? port : 5672
                };

                _connection = factory.CreateConnection();
                _channel = _connection.CreateModel();
                _channel.QueueDeclare(queue: _queueName,
                                     durable: true,
                                     exclusive: false,
                                     autoDelete: false,
                                     arguments: null);
                _logger.LogInformation("Successfully connected to RabbitMQ broker and declared queue '{QueueName}'", _queueName);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to initialize RabbitMQ connection. Running in degraded simulation mode.");
            }
        }

        public Task PublishClaimAsync(Claim claim)
        {
            return Task.Run(() =>
            {
                if (_channel == null)
                {
                    _logger.LogWarning("[Simulation Mode] Publisher offline. Claim {ClaimId} simulated asynchronous submission to external queue.", claim.ClaimId);
                    return;
                }

                var jsonPayload = JsonSerializer.Serialize(claim);
                var body = Encoding.UTF8.GetBytes(jsonPayload);

                var properties = _channel.CreateBasicProperties();
                properties.Persistent = true;

                lock (_channel)
                {
                    _channel.BasicPublish(exchange: string.Empty,
                                         routingKey: _queueName,
                                         basicProperties: properties,
                                         body: body);
                }

                _logger.LogInformation("Successfully published Claim {ClaimId} to RabbitMQ queue '{QueueName}'", claim.ClaimId, _queueName);
            });
        }

        public void Dispose()
        {
            try
            {
                _channel?.Close();
                _connection?.Close();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while closing RabbitMQ channel or connection");
            }
            GC.SuppressFinalize(this);
        }
    }
}`
  },
  {
    name: 'ClaimController.cs',
    language: 'csharp',
    path: 'ClaimSystem.Api/Controllers/ClaimController.cs',
    description: 'Receives the incoming Web API requests, applies synchronous validations, dispatches asynchronous publishing task, and returns immediate HTTP 202 Accepted status.',
    content: `using System;
using System.Threading.Tasks;
using ClaimSystem.Api.Models;
using ClaimSystem.Api.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace ClaimSystem.Api.Controllers
{
    [ApiController]
    [Route("api/v1/claims")]
    public class ClaimController : ControllerBase
    {
        private readonly IClaimValidationService _validationService;
        private readonly IClaimSubmissionPublisher _publisher;
        private readonly ILogger<ClaimController> _logger;

        public ClaimController(
            IClaimValidationService validationService,
            IClaimSubmissionPublisher publisher,
            ILogger<ClaimController> logger)
        {
            _validationService = validationService ?? throw new ArgumentNullException(nameof(validationService));
            _publisher = publisher ?? throw new ArgumentNullException(nameof(publisher));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        }

        /// <summary>
        /// Validates and submits a health insurance claim asynchronously.
        /// </summary>
        [HttpPost("submit")]
        [ProducesResponseType(StatusCodes.Status202Accepted)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> SubmitClaim([FromBody] Claim claim)
        {
            if (claim == null)
            {
                return BadRequest(new { Message = "Claim data cannot be null." });
            }

            if (string.IsNullOrEmpty(claim.ClaimId))
            {
                claim.ClaimId = Guid.NewGuid().ToString();
            }

            _logger.LogInformation("Receiving initial claim submission for ID: {ClaimId}.", claim.ClaimId);

            // Step 1: Pre-Claim Validation Rule Engine
            var validationResult = _validationService.ValidateClaim(claim);
            if (!validationResult.IsValid)
            {
                _logger.LogWarning("Validation failed for Claim {ClaimId} with {ErrorCount} violations.", claim.ClaimId, validationResult.Errors.Count);
                return BadRequest(new
                {
                    Message = "Pre-Claim Validation Rule Engine rejected the submission.",
                    Errors = validationResult.Errors,
                    RejectedItemCodes = validationResult.RejectedItemCodes
                });
            }

            // Step 2: Asynchronous Submission to Queue (non-blocking)
            try
            {
                await _publisher.PublishClaimAsync(claim);
                
                _logger.LogInformation("Claim {ClaimId} successfully queued for downstream processing.", claim.ClaimId);
                
                return Accepted(new
                {
                    Message = "Claim validated and accepted for queuing.",
                    ClaimId = claim.ClaimId,
                    QueueName = "claim_submission_queue",
                    SubmittedAt = DateTime.UtcNow
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to submit Claim {ClaimId} to downstream workflow message bus.", claim.ClaimId);
                return StatusCode(StatusCodes.Status500InternalServerError, new
                {
                    Message = "Claim is valid but queuing failed.",
                    Error = ex.Message
                });
            }
        }
    }
}`
  },
  {
    name: 'ClaimValidationServiceTests.cs',
    language: 'csharp',
    path: 'ClaimSystem.Tests/ClaimValidationServiceTests.cs',
    description: 'Evaluates the core rules within the smart health context using xUnit assertions and test isolation parameters.',
    content: `using System;
using System.Collections.Generic;
using ClaimSystem.Api.Models;
using ClaimSystem.Api.Services;
using Xunit;

namespace ClaimSystem.Tests
{
    public class ClaimValidationServiceTests
    {
        private readonly ClaimValidationService _validationService;

        public ClaimValidationServiceTests()
        {
            _validationService = new ClaimValidationService();
        }

        [Fact]
        public void ValidateClaim_WithValidClaim_ShouldPassValidation()
        {
            // Arrange
            var claim = new Claim
            {
                ClaimId = "CLAIM-001",
                PatientId = "P-1002",
                PatientName = "Jane Doe",
                InsuranceTypeId = 2, // SSO
                Diagnoses = new List<Diagnosis>
                {
                    new Diagnosis { DiagnosisCode = "I10", Description = "Essential hypertension", IsPrimary = true },
                    new Diagnosis { DiagnosisCode = "E11", Description = "Type 2 diabetes mellitus", IsPrimary = false }
                },
                ChargeItems = new List<ChargeItem>
                {
                    new ChargeItem { ItemCode = "DRUG-001", ItemName = "Metformin 500mg", UnitPrice = 5.50m, Quantity = 30 },
                    new ChargeItem { ItemCode = "A-EXCLUDE-99", ItemName = "Excluded Code under SSO (but allowed since Type isn't NHSO)", UnitPrice = 120.0m, Quantity = 1 }
                }
            };

            // Act
            var result = _validationService.ValidateClaim(claim);

            // Assert
            Assert.True(result.IsValid);
            Assert.Empty(result.Errors);
            Assert.Empty(result.RejectedItemCodes);
        }

        [Fact]
        public void ValidateClaim_MissingPrimaryDiagnosis_ShouldFailRule1()
        {
            // Arrange
            var claim = new Claim
            {
                ClaimId = "CLAIM-002",
                PatientId = "P-1003",
                PatientName = "John Smith",
                InsuranceTypeId = 1, // NHSO
                Diagnoses = new List<Diagnosis>
                {
                    new Diagnosis { DiagnosisCode = "I10", Description = "Essential hypertension", IsPrimary = false }
                },
                ChargeItems = new List<ChargeItem>()
            };

            // Act
            var result = _validationService.ValidateClaim(claim);

            // Assert
            Assert.False(result.IsValid);
            Assert.Contains(result.Errors, err => err.Contains("Rule 1 Violation: Claim must have exactly one Primary Diagnosis"));
        }

        [Fact]
        public void ValidateClaim_MultiplePrimaryDiagnoses_ShouldFailRule1()
        {
            // Arrange
            var claim = new Claim
            {
                ClaimId = "CLAIM-003",
                PatientId = "P-1004",
                PatientName = "Tim Cook",
                InsuranceTypeId = 3,
                Diagnoses = new List<Diagnosis>
                {
                    new Diagnosis { DiagnosisCode = "I10", Description = "Hypertension", IsPrimary = true },
                    new Diagnosis { DiagnosisCode = "E11", Description = "Diabetes", IsPrimary = true }
                },
                ChargeItems = new List<ChargeItem>()
            };

            // Act
            var result = _validationService.ValidateClaim(claim);

            // Assert
            Assert.False(result.IsValid);
            Assert.Contains(result.Errors, err => err.Contains("Rule 1 Violation: Claim has multiple Primary Diagnoses"));
        }

        [Fact]
        public void ValidateClaim_NHSOWithExcludedItemCode_ShouldFailRule2()
        {
            // Arrange
            var claim = new Claim
            {
                ClaimId = "CLAIM-004",
                PatientId = "P-1005",
                PatientName = "Sarah Connor",
                InsuranceTypeId = 1, // NHSO
                Diagnoses = new List<Diagnosis>
                {
                    new Diagnosis { DiagnosisCode = "K59.0", Description = "Constipation", IsPrimary = true }
                },
                ChargeItems = new List<ChargeItem>
                {
                    new ChargeItem { ItemCode = "A-EXCLUDE-DRUG-ABC", ItemName = "Experimental Laxative", UnitPrice = 450.0m, Quantity = 1 },
                    new ChargeItem { ItemCode = "MED-002", ItemName = "Standard saline injection", UnitPrice = 50.0m, Quantity = 2 }
                }
            };

            // Act
            var result = _validationService.ValidateClaim(claim);

            // Assert
            Assert.False(result.IsValid);
            Assert.Contains(result.Errors, err => err.Contains("Rule 2 Violation"));
            Assert.Single(result.RejectedItemCodes);
            Assert.Equal("A-EXCLUDE-DRUG-ABC", result.RejectedItemCodes[0]);
        }
    }
}`
  }
];

export default function CodeWorkspace() {
  const { language, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const filesList = INITIAL_CODE_FILES(t);
  const activeFile = filesList[activeTab];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="code-workspace-container" className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in">
      
      {/* Sidebar files selector */}
      <div id="code-files-list" className="space-y-2 lg:col-span-1">
        <span className="text-xs font-mono font-semibold tracking-wider text-slate-400 block mb-2 uppercase">
          {t.codeWorkspace.title}
        </span>
        {filesList.map((file, idx) => (
          <button
            key={file.name}
            id={`code-file-btn-${idx}`}
            onClick={() => setActiveTab(idx)}
            className={`w-full text-left p-3 rounded-lg border transition-all flex items-start gap-3 select-none ${
              activeTab === idx
                ? 'bg-indigo-950/40 border-indigo-500/50 text-indigo-200 shadow-md shadow-indigo-500/5'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            }`}
          >
            <FileCode className={`h-5 w-5 mt-0.5 shrink-0 ${activeTab === idx ? 'text-indigo-400' : 'text-slate-500'}`} />
            <div className="overflow-hidden">
              <span className="text-xs font-mono font-medium block truncate">{file.name}</span>
              <span className="text-[10px] text-slate-500 block truncate">{file.path}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Editor Main Section */}
      <div id="code-editor-panel" className="lg:col-span-3 bg-slate-950 border border-slate-800 rounded-xl flex flex-col h-[560px] relative overflow-hidden shadow-xl">
        
        {/* Editor stats bar */}
        <div className="bg-slate-900/80 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-slate-400" />
            <span className="font-mono text-xs text-slate-300 font-semibold">{activeFile.path}</span>
          </div>
          <button
            id="copy-to-clipboard-btn"
            onClick={handleCopy}
            className="text-slate-400 hover:text-slate-100 bg-slate-950 border border-slate-800 px-3 py-1 rounded text-xs transition duration-200 flex items-center gap-1 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                <span className="text-emerald-400 font-mono text-[10px] font-bold">{t.codeWorkspace.copiedBtn}</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span className="font-mono text-[10px]">{t.codeWorkspace.copyBtn}</span>
              </>
            )}
          </button>
        </div>

        {/* Short File Objective Description */}
        <div className="bg-indigo-950/20 text-[11px] text-slate-400 px-4 py-2 border-b border-slate-800/80 italic">
          <strong>{t.codeWorkspace.objective}:</strong> {activeFile.description}
        </div>

        {/* Scrollable code pane with customized high quality CSS highlights */}
        <div className="flex-1 overflow-auto p-4 font-mono text-[11px] text-slate-300 leading-relaxed scrollbar-thin scrollbar-thumb-indigo-500">
          <pre className="select-all">
            <code>
              {activeFile.content.split('\n').map((line, i) => {
                // Inline pseudo-syntax highlighting for key C# tokens
                const cleanLine = line
                  .replace(/(\bpublic\b|\bprivate\b|\bprotected\b|\busing\b|\bnamespace\b|\bclass\b|\binterface\b|\bget\b|\bset\b|\bnew\b|\breturn\b|\bthis\b|\bthrow\b|\bawait\b|\basync\b|\bvar\b|\btry\b|\bcatch\b|\bnull\b|\bdecimal\b|\bstring\b|\bbool\b|\bint\b|\bvoid\b)/g, 
                    `<span class="text-indigo-400">$1</span>`)
                  .replace(/(\bValidateClaim\b|\bPublishClaimAsync\b|\bSubmitClaim\b|\bDispose\b|\bWhere\b|\bSelect\b|\bAny\b|\bCount\b|\bContains\b|\bAssert\b)/g, 
                    `<span class="text-teal-300">$1</span>`)
                  .replace(/(\/\/.*$)/g, 
                    `<span class="text-slate-500 italic">$1</span>`)
                  .replace(/("(?:[^"\\]|\\.)*")/g, 
                    `<span class="text-amber-300">$1</span>`);

                return (
                  <div key={i} className="flex hover:bg-slate-900/30 px-1 py-[1px]">
                    <span className="w-8 shrink-0 text-slate-600 text-[10px] select-none text-right pr-3">{i + 1}</span>
                    <span dangerouslySetInnerHTML={{ __html: cleanLine || ' ' }} />
                  </div>
                );
              })}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}
