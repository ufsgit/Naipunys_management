import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, Branch, BranchAccountReportResult } from '../../core/data.service';

export interface BranchAccountRow {
  slNo: number;
  date: string;
  details: string;
  voucherNumber: string;
  payment: number;
  receipt: number;
  description: string;
  branchName?: string;
}

@Component({
  selector: 'app-branch-account-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="report-page-container">
      <div class="page-title">Branch Account Report</div>

      <!-- Filter Controls matching screenshot -->
      <div class="filter-card">
        <div class="filter-row">
          <div class="filter-field">
            <label class="filter-label">From</label>
            <input
              type="date"
              class="filter-input date-input"
              [(ngModel)]="filterFrom"
            />
          </div>

          <div class="filter-field">
            <label class="filter-label">To</label>
            <input
              type="date"
              class="filter-input date-input"
              [(ngModel)]="filterTo"
            />
          </div>

          <div class="filter-field">
            <label class="filter-label">Branch</label>
            <select class="filter-select" [(ngModel)]="filterBranch">
              <option value="All">All</option>
              <option *ngFor="let b of branches" [value]="b.id">{{ b.name }}</option>
            </select>
          </div>

          <div class="filter-buttons">
            <button type="button" class="btn-search" (click)="loadReport()">
              SEARCH
            </button>
            <button type="button" class="btn-export" (click)="exportToCSV()">
              EXPORT
            </button>
          </div>
        </div>
      </div>

      <!-- Table matching screenshot exactly -->
      <div class="table-container">
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 14%;">Date</th>
              <th style="width: 20%;">Details</th>
              <th style="width: 18%;"></th>
              <th style="width: 14%;">Voucher Number</th>
              <th style="width: 11%;">Payment</th>
              <th style="width: 11%;">Receipt</th>
              <th style="width: 12%;">Description</th>
            </tr>
          </thead>
          <tbody>
            <!-- 1. Opening Balance Row -->
            <tr class="data-row opening-row">
              <td></td>
              <td>Opening : {{ formattedOpening }}</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>

            <!-- 2. Transaction Rows -->
            <tr *ngFor="let row of reportData" class="data-row">
              <td>{{ row.date }}</td>
              <td>{{ row.details }}</td>
              <td></td>
              <td>{{ row.voucherNumber }}</td>
              <td>{{ formatAmount(row.payment) }}</td>
              <td>{{ formatAmount(row.receipt) }}</td>
              <td>{{ row.description }}</td>
            </tr>

            <!-- Loading indicator row if loading -->
            <tr *ngIf="isLoading">
              <td colspan="7" class="loading-cell">Loading transactions...</td>
            </tr>

            <!-- 3. Closing Balance Row -->
            <tr class="data-row closing-row">
              <td></td>
              <td>Closing : {{ formattedClosing }}</td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .report-page-container {
      padding: 16px 24px;
      background-color: #f4f6f8;
      min-height: calc(100vh - 60px);
      box-sizing: border-box;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #333333;
    }

    .page-title {
      font-size: 19px;
      font-weight: 400;
      color: #374151;
      margin: 0 0 14px 0;
      letter-spacing: -0.01em;
    }

    /* Filter Bar */
    .filter-card {
      border-top: 1px solid #e2e8f0;
      padding-top: 14px;
      margin-bottom: 16px;
    }

    .filter-row {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }

    .filter-field {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .filter-label {
      font-size: 13px;
      color: #374151;
      font-weight: 500;
    }

    .filter-input {
      height: 30px;
      padding: 0 8px;
      font-size: 13px;
      color: #1f2937;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 2px;
      outline: none;
      box-sizing: border-box;
    }

    .date-input {
      width: 140px;
    }

    .filter-select {
      height: 30px;
      min-width: 160px;
      padding: 0 8px;
      font-size: 13px;
      color: #1f2937;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 2px;
      outline: none;
      cursor: pointer;
    }

    .filter-input:focus,
    .filter-select:focus {
      border-color: #005696;
    }

    .filter-buttons {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-left: 6px;
    }

    .btn-search {
      background-color: #005696;
      color: #ffffff;
      font-weight: 700;
      font-size: 12px;
      letter-spacing: 0.05em;
      padding: 6px 18px;
      height: 30px;
      border-radius: 2px;
      border: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.15s ease;
    }

    .btn-search:hover {
      background-color: #004578;
    }

    .btn-export {
      background-color: #005696;
      color: #ffffff;
      font-weight: 700;
      font-size: 12px;
      letter-spacing: 0.05em;
      padding: 6px 18px;
      height: 30px;
      border-radius: 2px;
      border: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.15s ease;
    }

    .btn-export:hover {
      background-color: #004578;
    }

    /* Table Container & Table matching screenshot */
    .table-container {
      background: #ffffff;
      overflow-x: auto;
      border: 1px solid #d1d5db;
    }

    .report-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    .report-table th {
      background-color: #005696;
      color: #ffffff;
      font-size: 13px;
      font-weight: 500;
      padding: 8px 12px;
      border: 1px solid #004c85;
      white-space: nowrap;
    }

    .report-table td {
      padding: 10px 12px;
      font-size: 13px;
      color: #374151;
      border: 1px solid #e5e7eb;
      background-color: #ffffff;
    }

    .report-table tbody tr:hover td {
      background-color: #f9fafb;
    }

    .opening-row td {
      font-weight: 500;
    }

    .closing-row td {
      font-weight: 500;
    }

    .loading-cell {
      text-align: center;
      padding: 24px;
      color: #64748b;
      font-style: italic;
    }
  `]
})
export class BranchAccountReportComponent implements OnInit {
  reportData: BranchAccountRow[] = [];
  branches: Branch[] = [];

  filterFrom: string = '';
  filterTo: string = '';
  filterBranch: string = 'All';

  openingBalance: number = 0;
  totalReceipt: number = 0;
  totalPayment: number = 0;
  closingBalance: number = 0;

  isLoading: boolean = false;

  constructor(private dataService: DataService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    this.filterFrom = firstDay.toISOString().split('T')[0];
    this.filterTo = today.toISOString().split('T')[0];

    this.dataService.getBranches().subscribe(b => {
      this.branches = b;
      this.cdr.markForCheck();
    });

    this.loadReport();
  }

  loadReport() {
    this.isLoading = true;
    const branchId = this.filterBranch !== 'All' ? Number(this.filterBranch) : undefined;
    this.dataService.getBranchAccountReport(this.filterFrom, this.filterTo, branchId).subscribe({
      next: (res: BranchAccountReportResult) => {
        this.openingBalance = res.openingBalance;
        this.totalReceipt = res.totalReceipt;
        this.totalPayment = res.totalPayment;
        this.closingBalance = res.closingBalance;
        this.reportData = res.rows;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        console.error('[BranchAccountReport] Failed to load:', err);
        this.openingBalance = 0;
        this.totalReceipt = 0;
        this.totalPayment = 0;
        this.closingBalance = 0;
        this.reportData = [];
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  get formattedOpening(): string {
    const num = Number(this.openingBalance) || 0;
    return num % 1 === 0 ? num.toString() : num.toFixed(2);
  }

  get formattedClosing(): string {
    const num = Number(this.closingBalance) || 0;
    return num % 1 === 0 ? num.toString() : num.toFixed(2);
  }

  formatAmount(val: any): string {
    if (val === undefined || val === null || val === '') return '';
    const num = Number(val);
    if (isNaN(num) || num === 0) return '';
    return num % 1 === 0 ? num.toString() : num.toFixed(2);
  }

  exportToCSV() {
    const headers = ['Date', 'Details', '', 'Voucher Number', 'Payment', 'Receipt', 'Description'];
    const rows = [
      // Opening balance row
      ['', `"Opening : ${this.formattedOpening}"`, '', '', '', '', ''],
      // Transactions
      ...this.reportData.map(r => [
        `"${r.date}"`,
        `"${(r.details || '').replace(/"/g, '""')}"`,
        '',
        `"${r.voucherNumber || ''}"`,
        this.formatAmount(r.payment),
        this.formatAmount(r.receipt),
        `"${(r.description || '').replace(/"/g, '""')}"`
      ]),
      // Closing balance row
      ['', `"Closing : ${this.formattedClosing}"`, '', '', '', '', '']
    ];

    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `Branch_Account_Report_${this.filterFrom}_to_${this.filterTo}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
