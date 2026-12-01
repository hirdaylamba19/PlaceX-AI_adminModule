
import { RouterModule } from '@angular/router';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';

interface Student {
  id: string;
  databaseId: number;
  name: string;
  department: string;
  email: string;
  cgpa: number | null;
  graduationYear: number | null;
  status: string;
}

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './students.html',
  styleUrl: './students.css'
})
export class Students implements OnInit {

  constructor(
    private adminService: AdminService,
    private cdr: ChangeDetectorRef
  ) { }

  searchText = '';
  selectedDepartment = 'All';
  selectedStatus = 'All';

  students: Student[] = [];

  selectedStudent: Student | null = null;

  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadStudents();
  }

  // Fetch registered students from SQL Server
  loadStudents(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.adminService.getStudents().subscribe({
      next: (response: any[]) => {

        this.students = response.map((student: any) => ({
          id: `STU${String(student.id).padStart(3, '0')}`,
          databaseId: student.id,
          name: student.fullName,
          department: this.getDepartmentName(student.branch),
          email: student.email,
          cgpa: student.cgpa ?? null,
          graduationYear: student.graduationYear ?? null,

          // Placement status is not currently stored in the backend
          status: 'Not Updated'
        }));

        this.isLoading = false;
        this.cdr.detectChanges();

        console.log('Students loaded:', this.students);
      },

      error: (error) => {
        console.error('Error loading students:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to load students. Please try again.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Convert database branch codes into readable names
  getDepartmentName(branch: string | null): string {
    const departments: { [key: string]: string } = {
      CSE: 'Computer Science',
      IT: 'Information Technology',
      ECE: 'Electronics',
      ME: 'Mechanical',
      EE: 'Electrical',
      Other: 'Other'
    };

    return departments[branch || ''] || branch || 'Not Provided';
  }

  // Search and filter students
  get filteredStudents(): Student[] {
    return this.students.filter(student => {

      const search = this.searchText.toLowerCase().trim();

      const matchesSearch =
        student.name.toLowerCase().includes(search) ||
        student.id.toLowerCase().includes(search) ||
        student.email.toLowerCase().includes(search);

      const matchesDepartment =
        this.selectedDepartment === 'All' ||
        student.department === this.selectedDepartment;

      const matchesStatus =
        this.selectedStatus === 'All' ||
        student.status === this.selectedStatus;

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }

  // Placement counts
  get placedCount(): number {
    return this.students.filter(
      student => student.status === 'Placed'
    ).length;
  }

  get notPlacedCount(): number {
    return this.students.filter(
      student => student.status === 'Not Placed'
    ).length;
  }

  // Open student details
  viewStudent(student: Student): void {
    this.selectedStudent = student;
  }

  // Close student details
  closeDetails(): void {
    this.selectedStudent = null;
  }

}
