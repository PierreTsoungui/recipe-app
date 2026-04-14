import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private apiUrl = '/api/auth';
  private userSubject = new BehaviorSubject<any>(null);

  // Öffentliche Observables
  user$ = this.userSubject.asObservable();
  isLoggedIn$ = this.user$.pipe(map(user => !!user));
  isWriter$ = this.user$.pipe(map(user => user?.role === 'WRITER'));

  constructor(private http: HttpClient) {
    this.loadInitialUser();
  }

  private loadInitialUser() {
    this.getCurrentUser().subscribe({
      next: (user) => this.userSubject.next(user),
      error: () => this.userSubject.next(null)
    });
  }

  login(username: string, password: string): Observable<void> {
    return this.http.post<any>(`${this.apiUrl}/login`, { username, password }, {
      withCredentials: true
    }).pipe(
      map(response => {
        if (!response.success) {
          console.log(response.success)
          console.log(response.message)
          throw new Error(response.message);
        }
        this.userSubject.next(response.user);

      })

    );
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {}, { withCredentials: true }).pipe(
      tap(() => {
        this.userSubject.next(null);
      })
    );
  }

  getCurrentUser(): Observable<any> {
    return this.http.get(`${this.apiUrl}/me`, { withCredentials: true });
  }

  register(email: string, password: string, username: string, role: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, { email, password, username, role });
  }

  resendVerificationEmail(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/resend-verification-email`, { email });
  }

  verifyEmail(token: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-email/${token}`, {});
  }

  getUser(){
    return this.userSubject.value;
  }
}
