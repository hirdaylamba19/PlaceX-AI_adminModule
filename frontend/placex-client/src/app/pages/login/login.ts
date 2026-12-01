
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface LoginResponse {
  message: string;
  token: string;
  user: {
    userId: number;
    name: string;
    email: string;
    role: string;
  };
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  email = '';
  password = '';
  role = 'Student';
  message = '';
  isLoading = false;

  private apiUrl = 'http://localhost:5037/api/Auth';

  constructor(
    private http: HttpClient,
    private router: Router
  ) { }

  onLogin() {
    this.message = '';

    if (!this.email || !this.password) {
      this.message = 'Please enter email and password.';
      return;
    }

    this.isLoading = true;

    this.http.post<LoginResponse>(`${this.apiUrl}/login`, {
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response) => {
        // Store authentication details
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        localStorage.setItem('role', response.user.role);

        this.message = response.message;
        this.isLoading = false;

        // Redirect according to user role
        switch (response.user.role) {
          case 'Admin':
            this.router.navigate(['/admin/dashboard']);
            break;

          case 'Recruiter':
            this.router.navigate(['/recruiter/dashboard']);
            break;

          case 'Student':
            this.router.navigate(['/student/dashboard']);
            break;

          default:
            this.message = 'Invalid user role.';
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('role');
        }
      },

      error: (error) => {
        this.isLoading = false;

        this.message =
          error.error?.message ||
          'Login failed. Please check your credentials and try again.';
      }
    });
  }
}
