
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin.service';

interface Application {
  id: string;
  databaseId: number;
  student: string;
  studentId: string;
  company: string;
  position: string;
  appliedDate: string;
  status: string;
  cgpa: number | null;
}

@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './applications.html',
  styleUrl: './applications.css'
})
export class Applications implements OnInit {

  constructor(
    private adminService: AdminService,
    private cdr: ChangeDetectorRef
  ) { }

  searchText = '';
  selectedStatus = 'All';

  selectedApplication: Application | null = null;

  applications: Application[] = [];

  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.adminService.getApplications().subscribe({
      next: (response: any[]) => {

        this.applications = response.map((app: any) => ({
          id: `APP${String(app.id).padStart(3, '0')}`,
          databaseId: app.id,
          student: app.studentName || 'Not Provided',
          studentId: `STU${String(app.studentId).padStart(3, '0')}`,
          company: app.companyName || 'Not Provided',
          position: app.jobTitle || 'Not Provided',
          appliedDate: app.appliedAt
            ? new Date(app.appliedAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            })
            : 'Not Provided',
          status: app.status || 'Applied',
          cgpa: null
        }));

        this.isLoading = false;
        this.cdr.detectChanges();

        console.log('Applications loaded:', this.applications);
      },

      error: (error) => {
        console.error('Error loading applications:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to load applications. Please try again.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredApplications(): Application[] {
    return this.applications.filter(app => {

      const search = this.searchText.toLowerCase().trim();

      const matchesSearch =
        app.student.toLowerCase().includes(search) ||
        app.company.toLowerCase().includes(search) ||
        app.studentId.toLowerCase().includes(search) ||
        app.position.toLowerCase().includes(search) ||
        app.id.toLowerCase().includes(search);

      const matchesStatus =
        this.selectedStatus === 'All' ||
        app.status.toLowerCase() === this.selectedStatus.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }

  get totalApplications(): number {
    return this.applications.length;
  }

  get selectedCount(): number {
    return this.applications.filter(
      a => a.status.toLowerCase() === 'selected'
    ).length;
  }

  get shortlistedCount(): number {
    return this.applications.filter(
      a => a.status.toLowerCase() === 'shortlisted'
    ).length;
  }

  get pendingCount(): number {
    return this.applications.filter(
      a =>
        a.status.toLowerCase() === 'applied' ||
        a.status.toLowerCase() === 'under review'
    ).length;
  }

  viewApplication(application: Application): void {
    this.selectedApplication = application;
  }

  closeDetails(): void {
    this.selectedApplication = null;
  }
}
