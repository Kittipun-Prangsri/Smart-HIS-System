using System;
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
        /// <param name="claim">The claim model containing diagnoses and charge items.</param>
        /// <returns>202 Accepted if validation succeeds, or 400 Bad Request with details if validation fails.</returns>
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
}
