using Microsoft.AspNetCore.Mvc;
using Anthropic;
using Anthropic.Models.Messages;
using PharmacyApp.Data;
using System.Text.Json;

namespace PharmacyApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ChatController(IPharmacyStore store) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Ask([FromBody] ChatRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Question))
            return BadRequest(new { error = "Question is required." });

        var apiKey = Environment.GetEnvironmentVariable("ANTHROPIC_API_KEY");
        if (string.IsNullOrEmpty(apiKey))
            return StatusCode(503, new { error = "AI assistant is not configured. Set the ANTHROPIC_API_KEY environment variable." });

        var medicines = store.GetMedicines();
        var sales = store.GetSales();
        var today = DateTime.UtcNow;

        var medJson = JsonSerializer.Serialize(medicines.Select(m => new {
            id = m.Id,
            name = m.FullName,
            brand = m.Brand,
            notes = m.Notes,
            expiryDate = m.ExpiryDate.ToString("yyyy-MM-dd"),
            daysUntilExpiry = (m.ExpiryDate - today).Days,
            quantity = m.Quantity,
            price = m.Price
        }));

        var salesJson = JsonSerializer.Serialize(sales.Select(s => new {
            id = s.Id,
            medicineName = s.MedicineName,
            quantitySold = s.QuantitySold,
            priceAtSale = s.PriceAtSale,
            totalAmount = s.TotalAmount,
            saleDate = s.SaleDate.ToString("yyyy-MM-dd"),
            customerName = s.CustomerName
        }));

        var systemPrompt = $"""
            You are a helpful pharmacy assistant for ABC Pharmacy. Answer questions about medicines and sales
            using the live data below. Be concise and practical. Today is {today:yyyy-MM-dd}.

            MEDICINES:
            {medJson}

            SALES:
            {salesJson}

            Format monetary values with the ₹ symbol. Keep answers brief and actionable.
            If asked about expiring medicines, note any that expire within 30 days.
            If asked about low stock, flag items with fewer than 10 units.
            """;

        var client = new AnthropicClient() { ApiKey = apiKey };
        var response = await client.Messages.Create(new MessageCreateParams
        {
            Model = Model.ClaudeOpus4_8,
            MaxTokens = 1024,
            System = systemPrompt,
            Messages = [new() { Role = Role.User, Content = req.Question }]
        });

        var text = response.Content
            .Select(b => b.Value)
            .OfType<TextBlock>()
            .FirstOrDefault()?.Text ?? "Sorry, I couldn't generate a response.";

        return Ok(new { answer = text });
    }
}

public record ChatRequest(string Question);
