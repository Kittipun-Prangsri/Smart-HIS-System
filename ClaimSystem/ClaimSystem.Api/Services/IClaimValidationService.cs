using System.Collections.Generic;
using ClaimSystem.Api.Models;

namespace ClaimSystem.Api.Services
{
    public interface IClaimValidationService
    {
        ValidationResult ValidateClaim(Claim claim);
    }

    public class ValidationResult
    {
        public bool IsValid { get; set; }
        public List<string> Errors { get; set; } = new();
        public List<string> RejectedItemCodes { get; set; } = new();
    }
}
