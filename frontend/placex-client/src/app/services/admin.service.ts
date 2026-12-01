
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private apiUrl = 'http://localhost:5037/api/Admin';

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getDashboardStats(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/dashboard-stats`,
      { headers: this.getHeaders() }
    );
  }

  getStudents(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/students`,
      { headers: this.getHeaders() }
    );
  }

  getRecruiters(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/recruiters`,
      { headers: this.getHeaders() }
    );
  }

  getJobs(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/jobs`,
      { headers: this.getHeaders() }
    );
  }

  getApplications(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/applications`,
      { headers: this.getHeaders() }
    );
  }
}
