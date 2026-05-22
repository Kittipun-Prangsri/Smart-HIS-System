namespace ClaimSystem.Api.Models
{
    public class ChargeItem
    {
        public string ItemCode { get; set; } = string.Empty;
        public string ItemName { get; set; } = string.Empty;
        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
        public decimal TotalAmount => UnitPrice * Quantity;
    }
}
