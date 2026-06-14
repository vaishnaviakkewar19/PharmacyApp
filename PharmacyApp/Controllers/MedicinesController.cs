using Microsoft.AspNetCore.Mvc;
using PharmacyApp.Data;
using PharmacyApp.Models;

namespace PharmacyApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MedicinesController(IPharmacyStore store) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll([FromQuery] string? search)
    {
        var list = store.GetMedicines();
        if (!string.IsNullOrWhiteSpace(search))
            list = list.Where(m => m.FullName.Contains(search, StringComparison.OrdinalIgnoreCase)).ToList();
        return Ok(list);
    }

    [HttpGet("{id}")]
    public IActionResult Get(int id)
    {
        var m = store.GetMedicine(id);
        return m == null ? NotFound() : Ok(m);
    }

    [HttpPost]
    public IActionResult Add([FromBody] Medicine medicine)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var created = store.AddMedicine(medicine);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpPut("{id}")]
    public IActionResult Update(int id, [FromBody] Medicine medicine)
    {
        var updated = store.UpdateMedicine(id, medicine);
        return updated == null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{id}")]
    public IActionResult Delete(int id)
    {
        return store.DeleteMedicine(id) ? NoContent() : NotFound();
    }
}
