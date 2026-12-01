
import { RouterModule } from '@angular/router';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  constructor(
    private adminService: AdminService,
    private cdr: ChangeDetectorRef
  ) { }

  stats = [
    { title: 'Total Students', value: 0, icon: '🎓', change: 'Registered students' },
    { title: 'Total Recruiters', value: 0, icon: '🏢', change: 'Registered companies' },
    { title: 'Total Jobs', value: 0, icon: '💼', change: 'Posted job openings' },
    { title: 'Total Applications', value: 0, icon: '📄', change: 'Applications received' }
  ];

  jobDrives: any[] = [];
  applications: any[] = [];

  isLoadingJobs = false;
  isLoadingApplications = false;

  jobError = false;
  applicationError = false;

  ngOnInit(): void {
    this.loadDashboardStats();
    this.loadJobs();
    this.loadApplications();
  }

  loadDashboardStats(): void {
    this.adminService.getDashboardStats().subscribe({
      next: (response: any) => {
        this.stats = [
          {
            title: 'Total Students',
            value: Number(response.totalStudents ?? 0),
            icon: '🎓',
            change: 'Registered students'
          },
          {
            title: 'Total Recruiters',
            value: Number(response.totalRecruiters ?? 0),
            icon: '🏢',
            change: 'Registered companies'
          },
          {
            title: 'Total Jobs',
            value: Number(response.totalJobs ?? 0),
            icon: '💼',
            change: 'Posted job openings'
          },
          {
            title: 'Total Applications',
            value: Number(response.totalApplications ?? 0),
            icon: '📄',
            change: 'Applications received'
          }
        ];

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Dashboard stats API error:', error);
      }
    });
  }

  loadJobs(): void {
    this.isLoadingJobs = true;
    this.jobError = false;

    this.adminService.getJobs().subscribe({
      next: (response: any[]) => {
        this.jobDrives = response.slice(0, 4).map((job: any) => ({
          company: job.companyName || job.recruiterName || 'Not Provided',
          position: job.title || 'Not Provided',
          deadline: 'Not Provided',
          status: job.isActive ? 'Active' : 'Closed'
        }));

        this.isLoadingJobs = false;
        this.cdr.detectChanges();

        console.log('Dashboard jobs loaded:', this.jobDrives);
      },
      error: (error) => {
        console.error('Dashboard jobs API error:', error);

        this.jobError = true;
        this.isLoadingJobs = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadApplications(): void {
    this.isLoadingApplications = true;
    this.applicationError = false;

    this.adminService.getApplications().subscribe({
      next: (response: any[]) => {
        this.applications = response.slice(0, 4).map((app: any) => ({
          name: app.studentName || 'Not Provided',
          department: 'Not Available',
          company: app.companyName || 'Not Provided',
          status: app.status || 'Applied'
        }));

        this.isLoadingApplications = false;
        this.cdr.detectChanges();

        console.log('Dashboard applications loaded:', this.applications);
      },
      error: (error) => {
        console.error('Dashboard applications API error:', error);

        this.applicationError = true;
        this.isLoadingApplications = false;
        this.cdr.detectChanges();
      }
    });
  }
}
