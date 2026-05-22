using System;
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

            // Rule 2: Reject specific items (e.g., ItemCode starting with "A-EXCLUDE") if the InsuranceTypeId is 1 (NHSO)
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
}
