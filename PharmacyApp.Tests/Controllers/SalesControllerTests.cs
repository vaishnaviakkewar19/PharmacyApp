using Microsoft.AspNetCore.Mvc;
using Moq;
using PharmacyApp.Controllers;
using PharmacyApp.Data;
using PharmacyApp.Models;
using Xunit;

namespace PharmacyApp.Tests.Controllers;

public class SalesControllerTests
{
    private readonly Mock<IPharmacyStore> _storeMock = new();
    private readonly SalesController _controller;

    public SalesControllerTests()
    {
        _controller = new SalesController(_storeMock.Object);
    }

    private static SaleRecord MakeSaleRecord(int id = 1) => new()
    {
        Id = id,
        MedicineId = 1,
        MedicineName = "Paracetamol 650mg",
        QuantitySold = 2,
        PriceAtSale = 4.99m,
        TotalAmount = 9.98m,
        SaleDate = DateTime.UtcNow,
        CustomerName = "Test Customer"
    };

    [Fact]
    public void GetAll_ReturnsOkWithAllSales()
    {
        var sales = new List<SaleRecord> { MakeSaleRecord(1), MakeSaleRecord(2) };
        _storeMock.Setup(s => s.GetSales()).Returns(sales);

        var result = _controller.GetAll() as OkObjectResult;

        Assert.NotNull(result);
        Assert.Equal(200, result.StatusCode);
        Assert.Equal(sales, result.Value);
    }

    [Fact]
    public void GetAll_EmptyStore_ReturnsEmptyList()
    {
        _storeMock.Setup(s => s.GetSales()).Returns(new List<SaleRecord>());

        var result = _controller.GetAll() as OkObjectResult;

        Assert.NotNull(result);
        var list = Assert.IsAssignableFrom<IEnumerable<SaleRecord>>(result.Value);
        Assert.Empty(list);
    }

    [Fact]
    public void RecordSale_ValidSale_ReturnsOkWithSavedRecord()
    {
        var input = new SaleRecord { MedicineId = 1, QuantitySold = 2, CustomerName = "John" };
        var saved = MakeSaleRecord(1);
        _storeMock.Setup(s => s.AddSale(input)).Returns(saved);

        var result = _controller.RecordSale(input) as OkObjectResult;

        Assert.NotNull(result);
        Assert.Equal(200, result.StatusCode);
        Assert.Equal(saved, result.Value);
    }

    [Fact]
    public void RecordSale_InsufficientStock_ReturnsBadRequest()
    {
        var input = new SaleRecord { MedicineId = 1, QuantitySold = 9999, CustomerName = "John" };
        _storeMock.Setup(s => s.AddSale(input)).Returns((SaleRecord?)null);

        var result = _controller.RecordSale(input) as BadRequestObjectResult;

        Assert.NotNull(result);
        Assert.Equal(400, result.StatusCode);
    }

    [Fact]
    public void RecordSale_MedicineNotFound_ReturnsBadRequest()
    {
        var input = new SaleRecord { MedicineId = 99, QuantitySold = 1, CustomerName = "John" };
        _storeMock.Setup(s => s.AddSale(input)).Returns((SaleRecord?)null);

        var result = _controller.RecordSale(input) as BadRequestObjectResult;

        Assert.NotNull(result);
        Assert.Equal(400, result.StatusCode);
    }

    [Fact]
    public void RecordSale_StoreReturnsSavedRecord_CallsAddSaleOnce()
    {
        var input = new SaleRecord { MedicineId = 1, QuantitySold = 1, CustomerName = "Alice" };
        _storeMock.Setup(s => s.AddSale(input)).Returns(MakeSaleRecord(1));

        _controller.RecordSale(input);

        _storeMock.Verify(s => s.AddSale(input), Times.Once);
    }
}
