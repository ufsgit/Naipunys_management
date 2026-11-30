import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DataService, Branch, FeePendingItem } from '../../core/data.service';

@Component({
  selector: 'app-fee-pending-report',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="report-page-container">
      <!-- Page Title -->
      <div class="page-title">Fees Pending Report</div>

      <!-- Filter Controls matching TrackBox screenshot -->
      <div class="filter-card">
        <!-- Row 1: From & To Dates -->
        <div class="filter-row">
          <div class="filter-field">
            <label class="filter-label">From</label>
            <input
              type="date"
              class="filter-input date-input"
              [(ngModel)]="fromDate"
            />
          </div>

          <div class="filter-field">
            <label class="filter-label">To</label>
            <input
              type="date"
              class="filter-input date-input"
              [(ngModel)]="toDate"
            />
          </div>
        </div>

        <!-- Row 2: Ielts Status, Branch, Action Buttons -->
        <div class="filter-row mt-3">
          <div class="filter-field">
            <label class="filter-label">Ielts Status</label>
            <select class="filter-select" [(ngModel)]="selectedStatus">
              <option value="All">All</option>
              <option value="Running">Running</option>
              <option value="Stopped">Stopped</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div class="filter-field">
            <label class="filter-label">Branch</label>
            <select class="filter-select" [(ngModel)]="selectedBranch">
              <option value="All">All</option>
              <option *ngFor="let b of branches" [value]="b.name">{{ b.name }}</option>
            </select>
          </div>

          <div class="filter-buttons">
            <button type="button" class="btn-search" (click)="onSearch()">SEARCH</button>
            <button type="button" class="btn-export" (click)="exportToCsv()">EXPORT</button>
          </div>
        </div>
      </div>

      <!-- Report Table Card matching Image 1 -->
      <div class="table-container">
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 32%;">Name</th>
              <th style="width: 25%;">Phone Number</th>
              <th style="width: 23%;">Ielts Status</th>
              <th style="text-align: right; width: 20%;">Balance Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of filteredEntries" class="data-row">
              <td class="font-bold text-dark">{{ item.studentName }}</td>
              <td class="text-secondary">{{ item.phoneNumber }}</td>
              <td>
                <span
                  class="status-pill"
                  [ngClass]="getStatusPillClass(item.informationStatus)"
                >
                  {{ item.informationStatus || 'Running' }}
                </span>
              </td>
              <td style="text-align: right;" class="balance-text">
                {{ item.balanceAmount | number:'1.2-2' }}
              </td>
            </tr>
            <tr *ngIf="filteredEntries.length === 0">
              <td colspan="4" class="empty-state">No pending fees found for the selected criteria.</td>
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

    /* Filter Card */
    .filter-card {
      border-top: 1px solid #cbd5e1;
      padding-top: 14px;
      margin-bottom: 20px;
    }

    .filter-row {
      display: flex;
      align-items: center;
      gap: 32px;
      flex-wrap: wrap;
    }

    .filter-row.mt-3 {
      margin-top: 12px;
    }

    .filter-field {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .filter-label {
      font-size: 13px;
      color: #374151;
      font-weight: 400;
      min-width: 45px;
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
      width: 280px;
    }

    .filter-select {
      height: 30px;
      min-width: 170px;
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
      margin-left: 12px;
    }

    .btn-search,
    .btn-export {
      background-color: #005696;
      color: #ffffff;
      font-weight: 700;
      font-size: 12px;
      letter-spacing: 0.05em;
      height: 30px;
      padding: 0 18px;
      border-radius: 2px;
      border: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.15s ease;
    }

    .btn-search:hover,
    .btn-export:hover {
      background-color: #004c85;
    }

    /* Table Container */
    .table-container {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 2px;
      overflow-x: auto;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
    }

    .report-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    .report-table thead th {
      background-color: #005696;
      color: #ffffff;
      font-weight: 700;
      font-size: 13px;
      padding: 8px 12px;
      border: 1px solid #004c85;
      text-align: left;
    }

    .report-table thead th:last-child {
      text-align: right;
    }

    .report-table tbody tr {
      border-bottom: 1px solid #e2e8f0;
      transition: background-color 0.15s ease;
    }

    .report-table tbody tr:hover {
      background-color: #fafbfc;
    }

    .report-table td {
      padding: 9px 12px;
      font-size: 13px;
      color: #333333;
      border-right: 1px solid #f1f5f9;
    }

    .report-table td:last-child {
      border-right: none;
    }

    .font-bold {
      font-weight: 600;
    }

    .text-dark {
      color: #1e293b;
    }

    .text-secondary {
      color: #475569;
    }

    /* Status Capsule Pills */
    .status-pill {
      display: inline-block;
      padding: 0.2rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .pill-running {
      background-color: #dcfce7;
      color: #15803d;
    }

    .pill-stopped {
      background-color: #ffe4e6;
      color: #e11d48;
    }

    .pill-completed {
      background-color: #e0f2fe;
      color: #0369a1;
    }

    .balance-text {
      color: #c2410c;
      font-weight: 600;
      font-size: 13px;
    }

    .empty-state {
      text-align: center;
      padding: 2.5rem;
      color: #94a3b8;
    }

    @media (max-width: 900px) {
      .filter-row {
        gap: 16px;
      }
      .date-input {
        width: 100%;
      }
      .filter-select {
        width: 100%;
      }
    }
  `]
})
export class FeePendingReportComponent implements OnInit {
  fromDate: string = '';
  toDate: string = '';
  selectedStatus: string = 'All';
  selectedBranch: string = 'All';

  branches: Branch[] = [];
  entries: FeePendingItem[] = [];
  filteredEntries: FeePendingItem[] = [];

  constructor(private mockDataService: DataService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    const today = new Date().toISOString().split('T')[0];
    this.fromDate = today;
    this.toDate = today;

    this.mockDataService.getBranches().subscribe(b => {
      this.branches = b;
      this.cdr.markForCheck();
    });

    this.loadData();
  }

  loadData() {
    const branchObj = (this.selectedBranch && this.selectedBranch !== 'All') ? this.branches.find(b => b.name === this.selectedBranch) : null;
    const branchId = branchObj ? Number(branchObj.id) : undefined;
    const isCustomRange = this.fromDate && this.toDate && this.fromDate !== this.toDate;

    this.mockDataService.fetchFeePendingReport({
      branchId,
      status: (this.selectedStatus && this.selectedStatus !== 'All') ? this.selectedStatus : undefined,
      from: isCustomRange ? this.fromDate : undefined,
      to: this.toDate || undefined
    }).subscribe({
      next: data => {
        this.entries = data;
        this.applyFilters();
        this.cdr.markForCheck();
      },
      error: () => {
        this.mockDataService.getFeePendingEntries().subscribe(fallback => {
          this.entries = fallback;
          this.applyFilters();
          this.cdr.markForCheck();
        });
      }
    });
  }

  onSearch() {
    this.loadData();
  }

  applyFilters() {
    this.filteredEntries = this.entries.filter(e => {
      const matchStatus = !this.selectedStatus || this.selectedStatus === 'All' ||
        String(e.informationStatus).toLowerCase() === this.selectedStatus.toLowerCase();
      const matchBranch = !this.selectedBranch || this.selectedBranch === 'All' ||
        String(e.branch).toLowerCase() === this.selectedBranch.toLowerCase();
      return matchStatus && matchBranch;
    });
  }

  getStatusPillClass(status: string): string {
    const s = String(status || '').toLowerCase();
    if (s === 'running') return 'pill-running';
    if (s === 'stopped') return 'pill-stopped';
    if (s === 'completed') return 'pill-completed';
    return 'pill-running';
  }

  exportToCsv() {
    const headers = ['Name', 'Phone Number', 'Ielts Status', 'Balance Amount'];
    const rows = this.filteredEntries.map(e => [
      `"${e.studentName}"`,
      `"${e.phoneNumber}"`,
      e.informationStatus,
      e.balanceAmount.toFixed(2)
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Fees_Pending_Report_${this.toDate || 'export'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
