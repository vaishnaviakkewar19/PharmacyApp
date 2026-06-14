import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { DatePipe, DecimalPipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Medicine } from '../../core/models/medicine.model';
import { MedicinesService } from '../../core/services/medicines.service';
import { MedicineDialogComponent } from './medicine-dialog/medicine-dialog.component';

@Component({
  selector: 'app-medicines',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    NgClass,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './medicines.component.html',
  styleUrl: './medicines.component.scss',
})
export class MedicinesComponent implements OnInit {
  private svc     = inject(MedicinesService);
  private dialog  = inject(MatDialog);
  private snack   = inject(MatSnackBar);

  loading    = signal(true);
  searchQuery = '';
  dataSource  = new MatTableDataSource<Medicine>([]);
  columns     = ['index', 'fullName', 'brand', 'expiryDate', 'quantity', 'price', 'status', 'actions'];

  @ViewChild(MatSort)      set sort(s: MatSort)           { this.dataSource.sort = s; }
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { this.dataSource.paginator = p; }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next:  list => { this.dataSource.data = list; this.loading.set(false); },
      error: ()   => { this.loading.set(false); this.snack.open('Failed to load medicines.', 'Close', { duration: 3000 }); },
    });
  }

  onSearch() {
    this.dataSource.filter = this.searchQuery.trim().toLowerCase();
  }

  daysUntil(dateStr: string) {
    return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86_400_000);
  }

  isExpiryWarn(m: Medicine) { return this.daysUntil(m.expiryDate) <= 30; }
  isStockWarn(m: Medicine)  { return m.quantity < 10; }

  rowClass(m: Medicine) {
    if (this.isExpiryWarn(m)) return 'expiry-warn';
    if (this.isStockWarn(m))  return 'stock-warn';
    return '';
  }

  statusBadge(m: Medicine): { text: string; cls: string } {
    const days = this.daysUntil(m.expiryDate);
    if (days <= 0)  return { text: 'Expired',             cls: 'badge-red' };
    if (days <= 30) return { text: `Expires in ${days}d`, cls: 'badge-red' };
    if (m.quantity < 10) return { text: 'Low stock',      cls: 'badge-yellow' };
    return { text: 'OK', cls: 'badge-green' };
  }

  get totalItems() { return this.dataSource.data.reduce((s, m) => s + m.quantity, 0); }
  get expiringCount() { return this.dataSource.data.filter(m => this.isExpiryWarn(m)).length; }
  get lowStockCount() { return this.dataSource.data.filter(m => this.isStockWarn(m)).length; }

  openAdd() {
    this.dialog.open(MedicineDialogComponent, { data: null, width: '560px' })
      .afterClosed().subscribe(r => { if (r) this.load(); });
  }

  openEdit(m: Medicine) {
    this.dialog.open(MedicineDialogComponent, { data: m, width: '560px' })
      .afterClosed().subscribe(r => { if (r) this.load(); });
  }

  delete(m: Medicine) {
    if (!confirm(`Delete "${m.fullName}"? This cannot be undone.`)) return;
    this.svc.delete(m.id).subscribe({
      next:  () => { this.snack.open('Medicine deleted.', undefined, { duration: 2500 }); this.load(); },
      error: () => this.snack.open('Failed to delete.', 'Close', { duration: 3000 }),
    });
  }
}
