using Anthropic;
using Anthropic.Models.Messages;
using Microsoft.AspNetCore.Mvc;
using PharmacyApp.Data;
using System.Text.Json;

namespace PharmacyApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ChatController(JsonDataStore store) : ControllerBase
{
    private static readonly JsonSerializerOptions _compact = new() { WriteIndented = false };

    [HttpPost]
    public async Task<IActionResult> Ask([FromBody] ChatRequest? req)
    {
        if (string.IsNullOrWhiteSpace(req?.Question))
            return BadRequest(new { error = "Question is required." });

        var apiKey = Environment.GetEnvironmentVariable("ANTHROPIC_API_KEY");
        if (string.IsNullOrEmpty(apiKey))
            return StatusCode(503, new { error = "AI chat is not configured. Set the ANTHROPIC_API_KEY environment variable to enable this feature." });

        var medicines = store.GetMedicines();
        var sales = store.GetSales();

        var systemPrompt = $"""
            You are a pharmacy assistant AI for ABC Pharmacy.
            Answer questions about the pharmacy's medicines and sales data accurately and concisely.
            Respond in plain text only — no markdown, no ** bold **, no ## headers, no bullet point symbols.
            Keep answers to 2-4 sentences unless listing several items requires more.
            Today's date (UTC): {DateTime.UtcNow:yyyy-MM-dd}

            Current medicine inventory:
            {JsonSerializer.Serialize(medicines, _compact)}

            Sales records:
            {JsonSerializer.Serialize(sales, _compact)}
            """;

        try
        {
            var client = new AnthropicClient { ApiKey = apiKey };
            var response = await client.Messages.Create(new MessageCreateParams
            {
                Model = Model.ClaudeOpus4_8,
                MaxTokens = 512,
                System = new List<TextBlockParam> { new() { Text = systemPrompt } },
                Messages = [new() { Role = Role.User, Content = req.Question }]
            });

            var answer = response.Content.Select(b => b.Value).OfType<TextBlock>()
                                  .FirstOrDefault()?.Text ?? "I could not generate a response.";
            return Ok(new { answer });
        }
        catch (Exception ex)
        {
            return StatusCode(502, new { error = $"AI service error: {ex.Message}" });
        }
    }
}

public record ChatRequest(string? Question);
