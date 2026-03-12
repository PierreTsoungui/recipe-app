import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-check-email',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './check-email.html',
  styleUrl: './check-email.css',
})
export class CheckEmail  implements OnInit {
    
    email: string = '';
    message: string = '';
     error: string = '';
     isResending: boolean = false;
  constructor(private route: ActivatedRoute, private authService: AuthService) {}

  ngOnInit(): void {
    // Query-Parameter auslesen
    this.route.queryParams.subscribe(params => {
      this.email = params['email'] || '';
    });
  }

  resendEmail() {
    if(this.isResending)return;
    this.message = '';
    this.error = '';
    this.isResending = true;
    this.authService.resendVerificationEmail(this.email).subscribe({
      next: () => {
        this.message = 'Die Verifizierungs-E-Mail wurde erneut gesendet.';
        this.isResending=false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Fehler beim Senden der E-Mail';
         this.isResending=false;
      }
    });
   
  }
}
