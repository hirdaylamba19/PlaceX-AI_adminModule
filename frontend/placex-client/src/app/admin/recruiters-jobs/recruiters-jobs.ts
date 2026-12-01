
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-recruiters-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './recruiters-jobs.html',
  styleUrl: './recruiters-jobs.css'
})
export class RecruitersJobs implements OnInit {

  constructor(
    private adminService: AdminService,
    private cdr: ChangeDetectorRef
  ) { }

  activeTab = 'recruiters';

  recruiterSearch = '';
  recruiterStatus = 'All';

  jobSearch = '';
  jobStatus = 'All';

  recruiters: any[] = [];
  jobs: any[] = [];

  selectedRecruiter: any = null;
  selectedJob: any = null;

  isLoadingRecruiters = false;
  isLoadingJobs = false;

  errorMessage = '';

  ngOnInit(): void {
    this.loadRecruiters();
    this.loadJobs();
  }

  loadRecruiters(): void {
    this.isLoadingRecruiters = true;

    this.adminService.getRecruiters().subscribe({
      next: (response: any[]) => {
        this.recruiters = response.map((recruiter: any) => ({
          id: recruiter.id,
          company: recruiter.companyName || recruiter.fullName || 'Not Provided',
          email: recruiter.email || 'Not Provided',
          industry: recruiter.designation || 'Not Provided',
          status: 'Registered'
        }));

        this.isLoadingRecruiters = false;
        this.cdr.detectChanges();

        console.log('Recruiters loaded:', this.recruiters);
      },
      error: (error) => {
        console.error('Error loading recruiters:', error);
        this.errorMessage = 'Unable to load recruiters. Please try again.';
        this.isLoadingRecruiters = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadJobs(): void {
    this.isLoadingJobs = true;

    this.adminService.getJobs().subscribe({
      next: (response: any[]) => {
        this.jobs = response.map((job: any) => ({
          id: job.id,
          company: job.companyName || job.recruiterName || 'Not Provided',
          title: job.title || 'Not Provided',
          package: job.salary != null
            ? `₹${Number(job.salary).toLocaleString('en-IN')}`
            : 'Not Provided',
          deadline: 'Not Provided',
          status: job.isActive ? 'Active' : 'Closed',
          location: job.location || 'Not Provided',
          jobType: job.jobType || 'Not Provided',
          description: job.description || 'Not Provided',
          requiredSkills: job.requiredSkills || 'Not Provided',
          minCGPA: job.minCGPA ?? 'Not Provided'
        }));

        this.isLoadingJobs = false;
        this.cdr.detectChanges();

        console.log('Jobs loaded:', this.jobs);
      },
      error: (error) => {
        console.error('Error loading jobs:', error);
        this.errorMessage = 'Unable to load jobs. Please try again.';
        this.isLoadingJobs = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredRecruiters(): any[] {
    return this.recruiters.filter(recruiter => {
      const search = this.recruiterSearch.toLowerCase().trim();

      const matchesSearch =
        recruiter.company.toLowerCase().includes(search) ||
        recruiter.email.toLowerCase().includes(search) ||
        recruiter.industry.toLowerCase().includes(search);

      const matchesStatus =
        this.recruiterStatus === 'All' ||
        recruiter.status === this.recruiterStatus;

      return matchesSearch && matchesStatus;
    });
  }

  get filteredJobs(): any[] {
    return this.jobs.filter(job => {
      const search = this.jobSearch.toLowerCase().trim();

      const matchesSearch =
        job.company.toLowerCase().includes(search) ||
        job.title.toLowerCase().includes(search);

      const matchesStatus =
        this.jobStatus === 'All' ||
        job.status === this.jobStatus;

      return matchesSearch && matchesStatus;
    });
  }

  get verifiedRecruiters(): number {
    // Verification is not implemented yet.
    // Count registered recruiters instead.
    return this.recruiters.length;
  }

  get activeJobs(): number {
    return this.jobs.filter(job => job.status === 'Active').length;
  }

  viewRecruiter(recruiter: any): void {
    this.selectedRecruiter = recruiter;
  }

  viewJob(job: any): void {
    this.selectedJob = job;
  }

  closeDetails(): void {
    this.selectedRecruiter = null;
    this.selectedJob = null;
  }
}
