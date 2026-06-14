using Microsoft.AspNetCore.Mvc;
using Moq;
using PharmacyApp.Controllers;
using PharmacyApp.Data;
using PharmacyApp.Models;
using Xunit;

namespace PharmacyApp.Tests.Controllers;

public class MedicinesControllerTests
{
    private readonly Mock<IPharmacyStore> _storeMock = new();
    private readonly MedicinesController _controller;

    public MedicinesControllerTests()
    {
        _controller = new MedicinesController(_storeMock.Object);
    }

    private static Medicine MakeMedicine(int id = 1) => new()
    {
        Id = id,
        FullName = $"Medicine {id}",
        Brand = "BrandX",
        Notes = "Test notes",
        ExpiryDate = DateTime.UtcNow.AddDays(90),
        Quantity = 50,
        Price = 10.00m
    };

    [Fact]
    public void GetAll_NoSearch_ReturnsAllMedicines()
    {
        var medicines = new List<Medicine> { MakeMedicine(1), MakeMedicine(2) };
        _storeMock.Setup(s => s.GetMedicines()).Returns(medicines);

        var result = _controller.GetAll(null) as OkObjectResult;

        Assert.NotNull(result);
        Assert.Equal(200, result.StatusCode);
        Assert.Equal(medicines, result.Value);
    }

    [Fact]
    public void GetAll_WithSearch_ReturnsFilteredMedicines()
    {
        var medicines = new List<Medicine>
        {
            new() { Id = 1, FullName = "Paracetamol 650mg", Brand = "GSK", Quantity = 50, Price = 5m, ExpiryDate = DateTime.UtcNow.AddDays(90) },
            new() { Id = 2, FullName = "Amoxicillin 500mg", Brand = "Cipla", Quantity = 20, Price = 12m, ExpiryDate = DateTime.UtcNow.AddDays(60) }
        };
        _storeMock.Setup(s => s.GetMedicines()).Returns(medicines);

        var result = _controller.GetAll("para") as OkObjectResult;

        Assert.NotNull(result);
        var list = Assert.IsAssignableFrom<IEnumerable<Medicine>>(result.Value);
        Assert.Single(list);
        Assert.Equal("Paracetamol 650mg", list.First().FullName);
    }

    [Fact]
    public void GetAll_SearchCaseInsensitive_ReturnsMatch()
    {
        var medicines = new List<Medicine>
        {
            new() { Id = 1, FullName = "Paracetamol 650mg", Brand = "GSK", Quantity = 50, Price = 5m, ExpiryDate = DateTime.UtcNow.AddDays(90) }
        };
        _storeMock.Setup(s => s.GetMedicines()).Returns(medicines);

        var result = _controller.GetAll("PARACETAMOL") as OkObjectResult;

        Assert.NotNull(result);
        var list = Assert.IsAssignableFrom<IEnumerable<Medicine>>(result.Value);
        Assert.Single(list);
    }

    [Fact]
    public void GetAll_SearchNoMatch_ReturnsEmptyList()
    {
        _storeMock.Setup(s => s.GetMedicines()).Returns(new List<Medicine> { MakeMedicine(1) });

        var result = _controller.GetAll("xyz") as OkObjectResult;

        Assert.NotNull(result);
        var list = Assert.IsAssignableFrom<IEnumerable<Medicine>>(result.Value);
        Assert.Empty(list);
    }

    [Fact]
    public void Get_ExistingId_ReturnsOkWithMedicine()
    {
        var medicine = MakeMedicine(1);
        _storeMock.Setup(s => s.GetMedicine(1)).Returns(medicine);

        var result = _controller.Get(1) as OkObjectResult;

        Assert.NotNull(result);
        Assert.Equal(200, result.StatusCode);
        Assert.Equal(medicine, result.Value);
    }

    [Fact]
    public void Get_NonExistingId_ReturnsNotFound()
    {
        _storeMock.Setup(s => s.GetMedicine(99)).Returns((Medicine?)null);

        var result = _controller.Get(99);

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public void Add_ValidMedicine_ReturnsCreated()
    {
        var input = MakeMedicine(0);
        var created = MakeMedicine(1);
        _storeMock.Setup(s => s.AddMedicine(input)).Returns(created);

        var result = _controller.Add(input) as CreatedAtActionResult;

        Assert.NotNull(result);
        Assert.Equal(201, result.StatusCode);
        Assert.Equal(created, result.Value);
        Assert.Equal(nameof(_controller.Get), result.ActionName);
    }

    [Fact]
    public void Add_InvalidModel_ReturnsBadRequest()
    {
        _controller.ModelState.AddModelError("FullName", "Required");

        var result = _controller.Add(new Medicine());

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public void Update_ExistingId_ReturnsOkWithUpdatedMedicine()
    {
        var medicine = MakeMedicine(1);
        _storeMock.Setup(s => s.UpdateMedicine(1, medicine)).Returns(medicine);

        var result = _controller.Update(1, medicine) as OkObjectResult;

        Assert.NotNull(result);
        Assert.Equal(200, result.StatusCode);
        Assert.Equal(medicine, result.Value);
    }

    [Fact]
    public void Update_NonExistingId_ReturnsNotFound()
    {
        _storeMock.Setup(s => s.UpdateMedicine(99, It.IsAny<Medicine>())).Returns((Medicine?)null);

        var result = _controller.Update(99, MakeMedicine());

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public void Delete_ExistingId_ReturnsNoContent()
    {
        _storeMock.Setup(s => s.DeleteMedicine(1)).Returns(true);

        var result = _controller.Delete(1);

        Assert.IsType<NoContentResult>(result);
    }

    [Fact]
    public void Delete_NonExistingId_ReturnsNotFound()
    {
        _storeMock.Setup(s => s.DeleteMedicine(99)).Returns(false);

        var result = _controller.Delete(99);

        Assert.IsType<NotFoundResult>(result);
    }
}
