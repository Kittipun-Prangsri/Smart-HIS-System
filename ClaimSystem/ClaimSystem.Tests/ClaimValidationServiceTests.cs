using System;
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
}
