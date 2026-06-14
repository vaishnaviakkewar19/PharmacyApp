import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { SaleRecord } from '../../core/models/sale-record.model';
import { SalesService } from '../../core/services/sales.service';
import { MedicinesService } from '../../core/services/medicines.service';
import { SaleDialogComponent } from './sale-dialog/sale-dialog.component';

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSortModule,
    MatTableModule,
  ],
  templateUrl: './sales.component.html',
  styleUrl: './sales.component.scss',
})
export class SalesComponent implements OnInit {
  private salesSvc = inject(SalesService);
  private medSvc   = inject(MedicinesService);
  private dialog   = inject(MatDialog);
  private snack    = inject(MatSnackBar);

  loading    = signal(true);
  dataSource = new MatTableDataSource<SaleRecord>([]);
  columns    = ['index', 'medicineName', 'customerName', 'quantitySold', 'priceAtSale', 'totalAmount', 'saleDate'];

  @ViewChild(MatSort)      set sort(s: MatSort)           { this.dataSource.sort = s; }
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { this.dataSource.paginator = p; }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.salesSvc.getAll().subscribe({
      next:  list => {
        list.sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime());
        this.dataSource.data = list;
        this.loading.set(false);
      },
      error: () => { this.loading.set(false); this.snack.open('Failed to load sales.', 'Close', { duration: 3000 }); },
    });
  }

  get totalRevenue() {
    return this.dataSource.data.reduce((s, r) => s + r.totalAmount, 0);
  }

  openSaleDialog() {
    this.medSvc.getAll().subscribe(medicines => {
      const available = medicines.filter(m => m.quantity > 0);
      this.dialog.open(SaleDialogComponent, { data: available, width: '520px' })
        .afterClosed().subscribe(r => { if (r) this.load(); });
    });
  }
}
