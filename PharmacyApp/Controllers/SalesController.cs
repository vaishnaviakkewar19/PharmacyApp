using Microsoft.AspNetCore.Mvc;
using PharmacyApp.Data;
using PharmacyApp.Models;

namespace PharmacyApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SalesController(IPharmacyStore store) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll() => Ok(store.GetSales());

    [HttpPost]
    public IActionResult RecordSale([FromBody] SaleRecord sale)
    {
        var result = store.AddSale(sale);
        if (result == null)
            return BadRequest(new { error = "Insufficient stock or medicine not found." });
        return Ok(result);
    }
}
