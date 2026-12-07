import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, Branch, UserRow } from '../../core/data.service';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-login-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="report-page">
      <div class="page-header">
        <h2 class="page-title">Login Report</h2>
      </div>

      <div class="filter-card">
        <div class="filter-row">
          <div class="filter-item">
            <label>From</label>
            <input type="date" class="form-input" [(ngModel)]="fromDate" />
          </div>
          <div class="filter-item">
            <label>To</label>
            <input type="date" class="form-input" [(ngModel)]="toDate" />
          </div>
          <div class="filter-item">
            <label>Branch</label>
            <select class="form-select" [(ngModel)]="selectedBranch">
              <option value="All">All</option>
              <option *ngFor="let b of branches" [value]="b.name">{{ b.name }}</option>
            </select>
          </div>
          <div class="filter-item">
            <label>User</label>
            <select class="form-select" [(ngModel)]="selectedUser">
              <option value="All">All</option>
              <option *ngFor="let u of users" [value]="u.userName">{{ u.userName }}</option>
            </select>
          </div>
          <div class="filter-actions">
            <button type="button" class="btn-search" (click)="loadLoginReport()">SEARCH</button>
            <button type="button" class="btn-export" (click)="exportCsv()">EXPORT</button>
          </div>
        </div>
      </div>

      <div class="table-card">
        <div class="table-responsive">
          <table class="report-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>User</th>
                <th>Branch</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let row of filteredRows">
                <td>{{ row.date }}</td>
                <td>{{ row.time }}</td>
                <td>{{ row.user }}</td>
                <td>{{ row.branch }}</td>
              </tr>
              <tr *ngIf="filteredRows.length === 0">
                <td colspan="4" class="empty-cell">No login records found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .report-page { padding: 1rem 1.25rem; width: 100%; box-sizing: border-box; background: #f8fafc; min-height: calc(100vh - 60px); }
    .page-header { margin-bottom: 1.25rem; }
    .page-title { font-size: 1.5rem; font-weight: 700; color: #0f172a; margin: 0; }
    .filter-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1.25rem; margin-bottom: 1.25rem; }
    .filter-row { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; }
    .filter-item { display: flex; flex-direction: row; align-items: center; gap: 0.5rem; min-width: 170px; flex: 1; }
    .filter-item label { font-size: 0.8rem; font-weight: 600; color: #475569; white-space: nowrap; }
    .form-input, .form-select { flex: 1; min-width: 0; height: 34px; padding: 0 0.5rem; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 0.82rem; background: #fff; }
    .filter-actions { display: flex; gap: 0.6rem; }
    .btn-search { background: #2563eb; color: #fff; border: none; border-radius: 5px; padding: 0 1.25rem; height: 36px; font-weight: 700; font-size: 0.8rem; cursor: pointer; }
    .btn-export { background: #16a34a; color: #fff; border: none; border-radius: 5px; padding: 0 1.25rem; height: 36px; font-weight: 700; font-size: 0.8rem; cursor: pointer; }
    .table-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
    .table-responsive { overflow-x: auto; }
    .report-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
    .report-table th { background: #0b62b6; color: #fff; font-weight: 700; text-align: left; padding: 0.7rem 0.9rem; }
    .report-table td { padding: 0.65rem 0.9rem; border-bottom: 1px solid #f1f5f9; color: #1e293b; }
    .empty-cell { text-align: center; color: #64748b; padding: 1.5rem; }
  `]
})
export class LoginReportComponent implements OnInit {
  fromDate = '';
  toDate = '';
  selectedBranch = 'All';
  selectedUser = 'All';

  branches: Branch[] = [];
  users: UserRow[] = [];
  allRows: { date: string; time: string; user: string; branch: string }[] = [];
  filteredRows: { date: string; time: string; user: string; branch: string }[] = [];

  constructor(private dataService: DataService, private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.dataService.getBranches().subscribe(b => this.branches = b);
    this.dataService.getUserRows().subscribe(u => this.users = u);
    this.loadLoginReport();
  }

  loadLoginReport(): void {
    this.api.getLoginReport().subscribe({
      next: (res: any) => {
        this.allRows = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
        this.applyFilters();
        this.cdr.markForCheck();
      },
      error: () => {
        this.allRows = [];
        this.applyFilters();
        this.cdr.markForCheck();
      }
    });
  }

  applyFilters(): void {
    this.filteredRows = this.allRows.filter(r => {
      if (this.fromDate && r.date && r.date.slice(0, 10) < this.fromDate) return false;
      if (this.toDate && r.date && r.date.slice(0, 10) > this.toDate) return false;
      if (this.selectedBranch !== 'All' && (r.branch || '').toLowerCase() !== this.selectedBranch.toLowerCase()) return false;
      if (this.selectedUser !== 'All' && (r.user || '').toLowerCase() !== this.selectedUser.toLowerCase()) return false;
      return true;
    });
  }

  exportCsv(): void {
    const headers = ['Date', 'Time', 'User', 'Branch'];
    const lines = [headers.join(',')];
    this.filteredRows.forEach(r => {
      lines.push([r.date, r.time, r.user, r.branch]
        .map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'login-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
