
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface RegisterResponse {
  message: string;
  userId: number;
  name: string;
  email: string;
  role: string;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  constructor(private http: HttpClient) { }

  role: 'Student' | 'Recruiter' = 'Student';

  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';

  branch = '';
  cgpa: number | null = null;
  graduationYear: number | null = 2027;

  companyName = '';
  designation = '';

  message = '';
  messageType: 'success' | 'error' = 'error';
  isLoading = false;

  changeRole(newRole: 'Student' | 'Recruiter'): void {
    if (this.isLoading) return;

    this.role = newRole;
    this.message = '';

    // Reset fields belonging to the other role
    if (newRole === 'Student') {
      this.companyName = '';
      this.designation = '';
    } else {
      this.branch = '';
      this.cgpa = null;
      this.graduationYear = 2027;
    }
  }

  onRegister(): void {
    if (this.isLoading) return;

    this.message = '';

    if (this.password.length < 8) {
      this.showError('Password must contain at least 8 characters.');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.showError('Passwords do not match.');
      return;
    }

    if (!this.fullName.trim() || !this.email.trim()) {
      this.showError('Please enter your name and email.');
      return;
    }

    if (
      this.role === 'Student' &&
      (
        !this.branch ||
        this.cgpa === null ||
        !Number.isFinite(this.cgpa) ||
        this.cgpa < 0 ||
        this.cgpa > 10 ||
        this.graduationYear === null
      )
    ) {
      this.showError('Please enter valid academic details.');
      return;
    }

    if (
      this.role === 'Recruiter' &&
      (!this.companyName.trim() || !this.designation.trim())
    ) {
      this.showError('Please enter company details.');
      return;
    }

    const registrationData = {
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password,
      role: this.role,
      branch: this.role === 'Student' ? this.branch : null,
      cgpa: this.role === 'Student' ? this.cgpa : null,
      graduationYear: this.role === 'Student' ? this.graduationYear : null,
      companyName: this.role === 'Recruiter' ? this.companyName.trim() : null,
      designation: this.role === 'Recruiter' ? this.designation.trim() : null
    };

    this.isLoading = true;

    this.http.post<RegisterResponse>(
      'http://localhost:5037/api/Auth/register',
      registrationData
    ).subscribe({
      next: (response) => {
        this.messageType = 'success';
        this.message =
          response.message ||
          'Registration successful! You can now log in.';

        this.isLoading = false;

        this.fullName = '';
        this.email = '';
        this.password = '';
        this.confirmPassword = '';
        this.branch = '';
        this.cgpa = null;
        this.graduationYear = 2027;
        this.companyName = '';
        this.designation = '';
      },

      error: (error) => {
        this.showError(
          error.error?.message ||
          'Registration failed. Please try again.'
        );
        this.isLoading = false;
      }
    });
  }

  private showError(message: string): void {
    this.messageType = 'error';
    this.message = message;
  }
}
