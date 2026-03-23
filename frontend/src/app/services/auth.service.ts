import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private apiUrl = 'http://localhost:8080/api/auth';
  constructor(private http: HttpClient) {}

  register(email: string, password: string, username: string, role:String):Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, { email, password, username,role},{
       headers:{ 'Content-Type': 'application/json' }
    });
  }

  resendVerificationEmail(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/resend-verification-email`, { email });
  }
  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { username, password }, {
      headers: { 'Content-Type': 'application/json' }
    }); 
  }


  getCurrentUser(): Observable<any> {
    return this.http.get('/api/auth/me', { withCredentials: true });
  }
}
