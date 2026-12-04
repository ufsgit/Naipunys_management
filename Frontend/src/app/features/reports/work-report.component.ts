import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, Branch, DepartmentItem, StatusItem, EnquirySourceItem, FollowupTypeItem, UserRow } from '../../core/data.service';

@Component({
  selector: 'app-work-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="report-page">
      <div class="page-header">
        <h2 class="page-title">Work Report</h2>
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
            <label>To Staff</label>
            <select class="form-select" [(ngModel)]="selectedToStaff">
              <option value="All">All</option>
              <option *ngFor="let u of users" [value]="u.userName">{{ u.userName }}</option>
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
          <div class="filter-item">
            <label>Enquiry Source</label>
            <select class="form-select" [(ngModel)]="selectedEnquirySource">
              <option value="">Select</option>
              <option *ngFor="let e of enquirySources" [value]="e.name">{{ e.name }}</option>
            </select>
          </div>
          <div class="filter-item">
            <label>Follow-up Type</label>
            <select class="form-select" [(ngModel)]="selectedFollowupType">
              <option value="">Select</option>
              <option *ngFor="let f of followupTypes" [value]="f.name">{{ f.name }}</option>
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
                <th>Date</th>
                <th>Name</th>
                <th>Followup Type</th>
                <th>Branch</th>
                <th>By</th>
                <th>Department</th>
                <th>Status</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Remark</th>
                <th>To</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let row of filteredRows">
                <td>{{ row.date }}</td>
                <td>{{ row.studentName }}</td>
                <td>{{ row.type || '-' }}</td>
                <td>{{ row.branch || '-' }}</td>
                <td>{{ row.from }}</td>
                <td>{{ row.department || '-' }}</td>
                <td>{{ row.status }}</td>
                <td>{{ row.phone }}</td>
                <td>{{ row.email || '-' }}</td>
                <td>{{ row.remark }}</td>
                <td>{{ row.to }}</td>
              </tr>
              <tr *ngIf="filteredRows.length === 0">
                <td colspan="11" class="empty-cell">No work report records found.</td>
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
    .filter-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.75rem 1rem; margin-bottom: 1rem; width: 100%; box-sizing: border-box; }
    .filter-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.5rem 0.65rem; align-items: center; width: 100%; }
    .filter-item { display: flex; flex-direction: row; align-items: center; gap: 0.35rem; min-width: 0; }
    .filter-item label { font-size: 0.8rem; font-weight: 600; color: #475569; white-space: nowrap; }
    .form-input, .form-select { flex: 1; min-width: 0; height: 34px; padding: 0 0.5rem; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 0.82rem; background: #fff; }
    .filter-actions { grid-column: 5; display: flex; gap: 0.5rem; justify-content: flex-end; }
    .btn-search { background: #2563eb; color: #fff; border: none; border-radius: 5px; padding: 0 1.25rem; height: 36px; font-weight: 700; font-size: 0.8rem; cursor: pointer; }
    .btn-export { background: #16a34a; color: #fff; border: none; border-radius: 5px; padding: 0 1.25rem; height: 36px; font-weight: 700; font-size: 0.8rem; cursor: pointer; }
    .table-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
    .table-responsive { width: 100%; overflow-x: auto; }
    .report-table { width: 1950px; min-width: 1950px; border-collapse: collapse; font-size: 0.84rem; }
    .report-table th { background: #0b62b6; color: #fff; font-weight: 600; text-align: left; padding: 0.7rem 0.9rem; white-space: nowrap; }
    .report-table td { padding: 0.65rem 0.9rem; border-bottom: 1px solid #f1f5f9; color: #1e293b; white-space: nowrap; }
    .empty-cell { text-align: center; color: #64748b; padding: 1.5rem; }
    .total-bar { padding: 0.75rem 1rem; font-weight: 700; font-size: 0.85rem; color: #0f172a; background: #f8fafc; border-top: 1px solid #e2e8f0; }
    @media (max-width: 1024px) { .filter-grid { grid-template-columns: repeat(2, 1fr); } .filter-actions { grid-column: span 2; } }
  `]
})
export class WorkReportComponent implements OnInit {
  fromDate = '';
  toDate = '';
  selectedBranch = 'All';
  selectedBy = 'All';
  selectedToStaff = 'All';
  selectedDepartment = 'All';
  selectedStatus = 'All';
  selectedEnquirySource = '';
  selectedFollowupType = '';

  branches: Branch[] = [];
  departments: DepartmentItem[] = [];
  statuses: StatusItem[] = [];
  enquirySources: any[] = [];
  followupTypes: FollowupTypeItem[] = [];
  users: UserRow[] = [];

  allRows: any[] = [];
  filteredRows: any[] = [];

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.dataService.getBranches().subscribe(b => this.branches = b);
    this.dataService.getDepartmentItems().subscribe(d => this.departments = d);
    this.dataService.getStatusSettingsItems().subscribe(s => this.statuses = s);
    this.dataService.getEnquirySources().subscribe(e => this.enquirySources = e);
    this.dataService.getFollowupTypeItems().subscribe(f => this.followupTypes = f);
    this.dataService.getUserRows().subscribe(u => this.users = u);
    let studentsMap = new Map<string, any>();
    this.dataService.getStudents().subscribe(students => {
      studentsMap = new Map(students.map(s => [String(s.id), s]));
      this.allRows = this.allRows.map(r => {
        const st = studentsMap.get(String(r.studentId));
        return st ? { ...r, branch: st.branch || r.branch, department: st.department || r.department, email: st.email || r.email, enquirySource: st.enquirySource || r.enquirySource } : r;
      });
      this.applyFilters();
    });
    this.dataService.getFollowUps().subscribe(rows => {
      this.allRows = rows.map(r => {
        const st = studentsMap.get(String(r.studentId));
        return st ? { ...r, branch: st.branch || '', department: st.department || '', email: st.email || '', enquirySource: st.enquirySource || '' } : r;
      });
      this.applyFilters();
    });
  }

  applyFilters(): void {
    this.filteredRows = this.allRows.filter(r => {
      if (this.fromDate && r.date && r.date.slice(0, 10) < this.fromDate) return false;
      if (this.toDate && r.date && r.date.slice(0, 10) > this.toDate) return false;
      if (this.selectedBranch !== 'All' && (r.branch || '').toLowerCase() !== this.selectedBranch.toLowerCase()) return false;
      if (this.selectedDepartment !== 'All' && (r.department || '').toLowerCase() !== this.selectedDepartment.toLowerCase()) return false;
      if (this.selectedBy !== 'All' && (r.from || '').toLowerCase() !== this.selectedBy.toLowerCase()) return false;
      if (this.selectedToStaff !== 'All' && (r.to || '').toLowerCase() !== this.selectedToStaff.toLowerCase()) return false;
      if (this.selectedStatus !== 'All' && (r.status || '').toLowerCase() !== this.selectedStatus.toLowerCase()) return false;
      if (this.selectedEnquirySource && (r.enquirySource || '').toLowerCase() !== this.selectedEnquirySource.toLowerCase()) return false;
      if (this.selectedFollowupType && (r.type || '').toLowerCase() !== this.selectedFollowupType.toLowerCase()) return false;
      return true;
    });
  }

  exportCsv(): void {
    const headers = ['Sl No', 'Date', 'Student Name', 'Phone', 'Follow-up Type', 'Status', 'To Staff', 'By', 'Remark'];
    const lines = [headers.join(',')];
    this.filteredRows.forEach((r, i) => {
      lines.push([i + 1, r.date, r.studentName, r.phone, r.type, r.status, r.to, r.from, r.remark]
        .map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'work-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
