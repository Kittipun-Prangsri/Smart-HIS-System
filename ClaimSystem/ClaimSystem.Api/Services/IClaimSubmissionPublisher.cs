using System.Threading.Tasks;
using ClaimSystem.Api.Models;

namespace ClaimSystem.Api.Services
{
    public interface IClaimSubmissionPublisher
    {
        Task PublishClaimAsync(Claim claim);
    }
}
