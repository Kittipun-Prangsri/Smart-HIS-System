using System;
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
}
