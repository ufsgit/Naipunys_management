import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DataService, Branch, DepartmentItem, StatusItem, UserRow } from '../../core/data.service';

@Component({
  selector: 'app-student-report',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="report-page">
      <div class="page-header">
        <h2 class="page-title">Student Report</h2>
      </div>

      <div class="filter-card">
        <div class="top-filter-row">
          <div class="inline-group">
            <label>Search by</label>
            <select class="form-select sm-select" [(ngModel)]="searchBy">
              <option value="Name">Name</option>
              <option value="Mobile">Mobile</option>
              <option value="Note">Note</option>
            </select>
            <input type="text" class="form-input search-input" [(ngModel)]="searchText" (keyup.enter)="applyFilters()" placeholder="Search student name or phone" />
          </div>
          <div class="inline-group">
            <label class="checkbox-label">
              <input type="checkbox" [(ngModel)]="useDateFilter" /> Date
            </label>
            <span>From</span>
            <input type="date" class="form-input" [(ngModel)]="fromDate" [disabled]="!useDateFilter" />
            <span>To</span>
            <input type="date" class="form-input" [(ngModel)]="toDate" [disabled]="!useDateFilter" />
          </div>
          <div class="inline-group">
            <button type="button" class="btn-search" (click)="applyFilters()">SEARCH</button>
            <button type="button" class="btn-adv" (click)="showAdvanced = !showAdvanced">ADVANCED SEARCH</button>
          </div>
        </div>

        <div class="bottom-filter-row" *ngIf="showAdvanced">
          <div class="filter-item">
            <label>Department</label>
            <select class="form-select" [(ngModel)]="selectedDepartment" (change)="applyFilters()">
              <option value="All">All</option>
              <option *ngFor="let d of departments" [value]="d.name">{{ d.name }}</option>
            </select>
          </div>
          <div class="filter-item">
            <label>Assigned To</label>
            <select class="form-select" [(ngModel)]="selectedAssignedTo" (change)="applyFilters()">
              <option value="All">All</option>
              <option *ngFor="let u of users" [value]="u.userName">{{ u.userName }}</option>
            </select>
          </div>
          <div class="filter-item">
            <label>Status</label>
            <select class="form-select" [(ngModel)]="selectedStatus" (change)="applyFilters()">
              <option value="All">All</option>
              <option *ngFor="let s of statuses" [value]="s.name">{{ s.name }}</option>
            </select>
          </div>
          <div class="filter-item">
            <label>Registered</label>
            <select class="form-select" [(ngModel)]="selectedRegistered" (change)="applyFilters()">
              <option value="All">All</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>
      </div>

      <div class="table-card">
        <div class="table-responsive">
          <table class="report-table">
            <thead>
              <tr>
                <th>Sl No</th>
                <th>Select <input type="checkbox" [(ngModel)]="selectAll" (change)="toggleSelectAll()" /></th>
                <th>Profile</th>
                <th>FollowUp</th>
                <th>Name</th>
                <th>Mobile</th>
                <th>Remark</th>
                <th>Next FollowUp</th>
                <th>Department</th>
                <th>Status</th>
                <th>To</th>
                <th>From</th>
                <th>Date</th>
                <th>Time</th>
                <th>E-Mail</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of filteredRows; let i = index">
                <td>{{ i + 1 }}</td>
                <td><input type="checkbox" [(ngModel)]="s.selected" /></td>
                <td><a [routerLink]="['/students/detail', s.name]" [queryParams]="{tab: 'details'}" class="student-link">Profile</a></td>
                <td><a [routerLink]="['/students/detail', s.name]" [queryParams]="{tab: 'followup'}" class="student-link">FollowUp</a></td>
                <td><a [routerLink]="['/students/detail', s.name]" class="student-link">{{ s.name }}</a></td>
                <td>{{ s.mobile }}</td>
                <td>{{ s.remark || '-' }}</td>
                <td>{{ s.nextFollowUp || '-' }}</td>
                <td>{{ s.department || '-' }}</td>
                <td>{{ s.status || '-' }}</td>
                <td>{{ s.to || '-' }}</td>
                <td>{{ s.from || '-' }}</td>
                <td>{{ s.date || '-' }}</td>
                <td>{{ s.time || '-' }}</td>
                <td>{{ s.email || '-' }}</td>
              </tr>
              <tr *ngIf="filteredRows.length === 0">
                <td colspan="15" class="empty-cell">No students found.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="total-bar">Total {{ filteredRows.length }} Students</div>
      </div>
    </div>
  `,
  styles: [`
    .report-page { padding: 1rem 1.25rem; width: 100%; box-sizing: border-box; background: #f8fafc; min-height: calc(100vh - 60px); }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
    .page-title { font-size: 1.5rem; font-weight: 700; color: #0f172a; margin: 0; }
    .btn-transfer { background: #7c3aed; color: #fff; border: none; border-radius: 6px; padding: 0.55rem 1.25rem; font-weight: 700; font-size: 0.82rem; cursor: pointer; }
    .filter-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.75rem 1rem; margin-bottom: 1rem; display: flex; flex-direction: column; gap: 0.75rem; width: 100%; box-sizing: border-box; }
    .top-filter-row { display: flex; flex-wrap: nowrap; gap: 0.5rem; align-items: center; justify-content: space-between; width: 100%; }
    .bottom-filter-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; padding-top: 0.65rem; border-top: 1px solid #f1f5f9; }
    .inline-group { display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: #334155; white-space: nowrap; }
    .checkbox-label { display: flex; align-items: center; gap: 0.35rem; font-weight: 600; }
    .filter-item { display: flex; align-items: center; gap: 0.6rem; }
    .filter-item label { font-size: 0.8rem; font-weight: 600; color: #475569; white-space: nowrap; }
    .form-input, .form-select { height: 36px; padding: 0 0.65rem; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 0.85rem; background: #fff; }
    .sm-select { width: 100px; }
    .search-input { width: 220px; }
    .btn-search { background: #2563eb; color: #fff; border: none; border-radius: 5px; padding: 0 1.25rem; height: 36px; font-weight: 700; font-size: 0.8rem; cursor: pointer; }
    .btn-adv { background: #16a34a; color: #fff; border: none; border-radius: 5px; padding: 0 1rem; height: 36px; font-weight: 700; font-size: 0.8rem; cursor: pointer; }
    .table-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
    .table-responsive { width: 100%; overflow-x: auto; }
    .report-table { width: 1950px; min-width: 1950px; border-collapse: collapse; font-size: 0.84rem; }
    .report-table th { background: #0b62b6; color: #fff; font-weight: 600; text-align: left; padding: 0.7rem 0.9rem; white-space: nowrap; }
    .report-table td { padding: 0.65rem 0.9rem; border-bottom: 1px solid #f1f5f9; color: #1e293b; white-space: nowrap; }
    .student-link { color: #2563eb; font-weight: 600; text-decoration: none; }
    .empty-cell { text-align: center; color: #64748b; padding: 1.5rem; }
    .total-bar { padding: 0.75rem 1rem; font-weight: 700; font-size: 0.85rem; color: #0f172a; background: #f8fafc; border-top: 1px solid #e2e8f0; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .transfer-modal { background: #fff; width: 420px; border-radius: 4px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.2); }
    .modal-header { background: #0b62b6; color: #fff; padding: 0.75rem 1rem; display: flex; justify-content: space-between; align-items: center; font-weight: 600; }
    .modal-close { background: none; border: none; color: #fff; font-size: 1.25rem; cursor: pointer; }
    .modal-body { padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; }
    .modal-row { display: grid; grid-template-columns: 80px 1fr; align-items: center; gap: 0.75rem; font-size: 0.85rem; }
    .req { color: #dc2626; }
    .modal-actions { display: flex; justify-content: center; gap: 0.5rem; margin-top: 0.5rem; }
    @media (max-width: 1024px) { .bottom-filter-row { grid-template-columns: repeat(2, 1fr); } }
  `]
})
export class StudentReportComponent implements OnInit {
  searchBy = 'Name';
  searchText = '';
  useDateFilter = true;
  fromDate = '';
  toDate = '';
  showAdvanced = false;
  selectedDepartment = 'All';
  selectedAssignedTo = 'All';
  selectedStatus = 'All';
  selectedRegistered = 'All';

  branches: Branch[] = [];
  departments: DepartmentItem[] = [];
  statuses: StatusItem[] = [];
  users: UserRow[] = [];
  allRows: any[] = [];
  filteredRows: any[] = [];
  selectAll = false;
  showTransferModal = false;
  transferBranch = '';
  transferUser = '';

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.dataService.getBranches().subscribe(b => this.branches = b);
    this.dataService.getDepartmentItems().subscribe(d => this.departments = d);
    this.dataService.getStatusSettingsItems().subscribe(s => this.statuses = s);
    this.dataService.getUserRows().subscribe(u => this.users = u);
    let studentsMap = new Map<string, any>();
    this.dataService.getStudents().subscribe(students => {
      studentsMap = new Map(students.map(s => [String(s.id), s]));
      this.allRows = this.allRows.map(r => {
        const st = studentsMap.get(String(r.slNo));
        return st ? { ...r, date: st.admissionDate || r.date || '', email: st.email || r.email || '' } : r;
      });
      this.applyFilters();
    });
    this.dataService.fetchStudents().subscribe(rows => {
      this.allRows = rows.map((r: any) => {
        const st = studentsMap.get(String(r.slNo));
        return st ? { ...r, date: st.admissionDate || '', email: st.email || '' } : r;
      });
      this.applyFilters();
    });
  }

  applyFilters(): void {
    const q = this.searchText.trim().toLowerCase();
    this.filteredRows = this.allRows.filter(s => {
      if (q) {
        if (this.searchBy === 'Name' && !(s.name || '').toLowerCase().includes(q)) return false;
        if (this.searchBy === 'Mobile' && !(s.mobile || '').toLowerCase().includes(q)) return false;
        if (this.searchBy === 'Note' && !(s.note || '').toLowerCase().includes(q)) return false;
      }
      if (this.useDateFilter && (this.fromDate || this.toDate)) {
        const ymd = this.toYMD(s.date || s.nextFollowUp);
        if (!ymd) return false;
        if (this.fromDate && ymd < this.fromDate) return false;
        if (this.toDate && ymd > this.toDate) return false;
      }
      if (this.selectedDepartment !== 'All' && (s.department || '').toLowerCase() !== this.selectedDepartment.toLowerCase()) return false;
      if (this.selectedAssignedTo !== 'All' && (s.to || '').toLowerCase() !== this.selectedAssignedTo.toLowerCase()) return false;
      if (this.selectedStatus !== 'All' && (s.status || '').toLowerCase() !== this.selectedStatus.toLowerCase()) return false;
      const isReg = Boolean(s.isRegistered) || this.dataService.isStudentRegistered(s.name);
      if (this.selectedRegistered === 'Yes' && !isReg) return false;
      if (this.selectedRegistered === 'No' && isReg) return false;
      return true;
    });
  }

  private toYMD(val: string): string {
    if (!val) return '';
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
    const dmy = str.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
    const d = new Date(str);
    if (isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  toggleSelectAll(): void {
    this.filteredRows.forEach(r => r.selected = this.selectAll);
  }
}
