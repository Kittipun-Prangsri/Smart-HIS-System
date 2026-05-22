namespace ClaimSystem.Api.Models
{
    public class Diagnosis
    {
        public string DiagnosisCode { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public bool IsPrimary { get; set; }
    }
}
