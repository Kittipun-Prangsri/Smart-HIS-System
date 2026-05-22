using System;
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
}
