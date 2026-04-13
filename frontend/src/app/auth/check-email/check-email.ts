import { Component, OnDestroy, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-check-email',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './check-email.html',
  styleUrl: './check-email.css',
})
export class CheckEmail implements OnInit, OnDestroy {
  isVerifying = false;
  verified = false;
  isResending = false;
  email = '';
  message = '';
  verificationError = '';
  successMessage = '';
  errorMessage = '';
  private timeoutId: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const token = this.route.snapshot.paramMap.get('token');

    if (token) {
      this.verifyEmail(token);
      return;
    }

    this.route.queryParams.subscribe(params => {
      this.email = params['email'] || '';
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }

  verifyEmail(token: string): void {
    this.isVerifying = true;
    this.verificationError = '';
    this.cdr.detectChanges();
    console.log("Ich komme hier")
    this.authService.verifyEmail(token).subscribe({
      next: (res: { message: string }) => {
        this.isVerifying = false;
        this.verified = true;
        this.message = res.message || 'Email successfully verified.';
        this.cdr.detectChanges();

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (err) => {
        this.isVerifying = false;
        this.verificationError = err.error?.message || 'Email verification failed. The link may have expired.';
        this.cdr.detectChanges();
      }
    });
  }

  resetVerificationError(): void {
    this.verificationError = '';
    this.router.navigate(['/login']);
  }

  resendEmail(): void {
    if (this.isResending) {
      return;
    }

    if (!this.email) {
      this.errorMessage = 'Email address is missing. Please go back and try again.';
      this.cdr.detectChanges();
      return;
    }

    this.clearMessages();
    this.isResending = true;
    this.cdr.detectChanges();

    this.authService.resendVerificationEmail(this.email).subscribe({
      next: (res) => {
        this.successMessage = res.message || 'Verification email has been sent!';
        this.isResending = false;
        this.cdr.detectChanges();

        setTimeout(() => {
          this.cdr.detectChanges();
        }, 50);

        this.timeoutId = setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
          this.timeoutId = null;
        }, 5000);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to send verification email.';
        this.isResending = false;
        this.cdr.detectChanges();

        setTimeout(() => {
          if (this.errorMessage) {
            this.errorMessage = '';
            this.cdr.detectChanges();
          }
        }, 8000);
      }
    });
  }

  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.cdr.detectChanges();

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
}
