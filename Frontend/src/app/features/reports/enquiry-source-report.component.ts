import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, Branch, DepartmentItem, StatusItem, UserRow } from '../../core/data.service';

@Component({
  selector: 'app-enquiry-source-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="report-page">
      <div class="page-header">
        <h2 class="page-title">Enquiry Source Report</h2>
      </div>

      <div class="filter-card">
        <div class="filter-grid">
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
            <label>By</label>
            <select class="form-select" [(ngModel)]="selectedBy">
              <option value="All">All</option>
              <option *ngFor="let u of users" [value]="u.userName">{{ u.userName }}</option>
            </select>
          </div>
          <div class="filter-item">
            <label>Enquiry Source</label>
            <select class="form-select" [(ngModel)]="selectedEnquirySource">
              <option value="">Select</option>
              <option *ngFor="let e of enquirySources" [value]="e.name">{{ e.name }}</option>
            </select>
          </div>
          <div class="filter-item">
            <label>Department</label>
            <select class="form-select" [(ngModel)]="selectedDepartment">
              <option value="All">All</option>
              <option *ngFor="let d of departments" [value]="d.name">{{ d.name }}</option>
            </select>
          </div>
          <div class="filter-item">
            <label>Status</label>
            <select class="form-select" [(ngModel)]="selectedStatus">
              <option value="All">All</option>
              <option *ngFor="let s of statuses" [value]="s.name">{{ s.name }}</option>
            </select>
          </div>
          <div class="filter-actions">
            <button type="button" class="btn-search" (click)="applyFilters()">SEARCH</button>
            <button type="button" class="btn-export" (click)="exportCsv()">EXPORT</button>
          </div>
        </div>
      </div>

      <div class="table-card">
        <div class="table-responsive">
          <table class="report-table">
            <thead>
              <tr>
                <th>Sl No</th>
                <th>Name</th>
                <th>Mobile</th>
                <th>Branch</th>
                <th>Department</th>
                <th>Enquiry Source</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let r of filteredRows; let i = index">
                <td>{{ i + 1 }}</td>
                <td>{{ r.name }}</td>
                <td>{{ r.mobile }}</td>
                <td>{{ r.branch }}</td>
                <td>{{ r.department }}</td>
                <td>{{ r.enquirySource || '-' }}</td>
                <td>{{ r.status }}</td>
              </tr>
              <tr *ngIf="filteredRows.length === 0">
                <td colspan="7" class="empty-cell">No enquiry source records found.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="total-bar">Total {{ filteredRows.length }} Entries</div>
      </div>
    </div>
  `,
  styles: [`
    .report-page { padding: 1rem 1.25rem; width: 100%; box-sizing: border-box; background: #f8fafc; min-height: calc(100vh - 60px); }
    .page-header { margin-bottom: 1.25rem; }
    .page-title { font-size: 1.5rem; font-weight: 700; color: #0f172a; margin: 0; }
    .filter-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1.25rem; margin-bottom: 1.25rem; }
    .filter-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.85rem 1rem; align-items: center; }
    .filter-item { display: flex; flex-direction: row; align-items: center; gap: 0.5rem; }
    .filter-item label { font-size: 0.8rem; font-weight: 600; color: #475569; white-space: nowrap; }
    .form-input, .form-select { flex: 1; min-width: 0; height: 34px; padding: 0 0.5rem; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 0.82rem; background: #fff; }
    .filter-actions { display: flex; gap: 0.5rem; justify-content: flex-start; }
    .btn-search { background: #2563eb; color: #fff; border: none; border-radius: 5px; padding: 0 1.25rem; height: 36px; font-weight: 700; font-size: 0.8rem; cursor: pointer; }
    .btn-export { background: #16a34a; color: #fff; border: none; border-radius: 5px; padding: 0 1.25rem; height: 36px; font-weight: 700; font-size: 0.8rem; cursor: pointer; }
    .table-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
    .table-responsive { overflow-x: auto; }
    .report-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
    .report-table th { background: #f1f5f9; color: #334155; font-weight: 700; text-align: left; padding: 0.7rem 0.9rem; border-bottom: 1px solid #e2e8f0; }
    .report-table td { padding: 0.65rem 0.9rem; border-bottom: 1px solid #f1f5f9; color: #1e293b; }
    .empty-cell { text-align: center; color: #64748b; padding: 1.5rem; }
    .total-bar { padding: 0.75rem 1rem; font-weight: 700; font-size: 0.85rem; color: #0f172a; background: #f8fafc; border-top: 1px solid #e2e8f0; }
    @media (max-width: 1024px) { .filter-grid { grid-template-columns: repeat(2, 1fr); } }
  `]
})
export class EnquirySourceReportComponent implements OnInit {
  fromDate = '';
  toDate = '';
  selectedBranch = 'All';
  selectedBy = 'All';
  selectedEnquirySource = '';
  selectedDepartment = 'All';
  selectedStatus = 'All';

  branches: Branch[] = [];
  departments: DepartmentItem[] = [];
  statuses: StatusItem[] = [];
  enquirySources: any[] = [];
  users: UserRow[] = [];

  allRows: any[] = [];
  filteredRows: any[] = [];

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.dataService.getBranches().subscribe(b => this.branches = b);
    this.dataService.getDepartmentItems().subscribe(d => this.departments = d);
    this.dataService.getStatusSettingsItems().subscribe(s => this.statuses = s);
    this.dataService.getEnquirySources().subscribe(e => this.enquirySources = e);
    this.dataService.getUserRows().subscribe(u => this.users = u);
    this.dataService.getStudents().subscribe(rows => {
      this.allRows = rows;
      this.applyFilters();
    });
  }

  applyFilters(): void {
    this.filteredRows = this.allRows.filter(s => {
      if (this.fromDate || this.toDate) {
        const rawDate = s.admissionDate || s.date || '';
        const d = rawDate ? new Date(rawDate) : null;
        if (d && !isNaN(d.getTime())) {
          const ymd = d.toISOString().slice(0, 10);
          if (this.fromDate && ymd < this.fromDate) return false;
          if (this.toDate && ymd > this.toDate) return false;
        }
      }
      if (this.selectedBranch !== 'All' && (s.branch || '').toLowerCase() !== this.selectedBranch.toLowerCase()) return false;
      if (this.selectedBy !== 'All' && (s.registeredBy || s.from || '').toLowerCase() !== this.selectedBy.toLowerCase()) return false;
      if (this.selectedDepartment !== 'All' && (s.department || '').toLowerCase() !== this.selectedDepartment.toLowerCase()) return false;
      if (this.selectedStatus !== 'All' && (s.status || '').toLowerCase() !== this.selectedStatus.toLowerCase()) return false;
      if (this.selectedEnquirySource && (s.enquirySource || '').toLowerCase() !== this.selectedEnquirySource.toLowerCase()) return false;
      return true;
    });
  }

  exportCsv(): void {
    const headers = ['Sl No', 'Name', 'Mobile', 'Branch', 'Department', 'Enquiry Source', 'Status'];
    const lines = [headers.join(',')];
    this.filteredRows.forEach((r, i) => {
      lines.push([i + 1, r.name, r.mobile, r.branch, r.department, r.enquirySource || '', r.status]
        .map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'enquiry-source-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
