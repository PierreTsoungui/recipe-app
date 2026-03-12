import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
})
export class Register {
  @ViewChild('registerForm') registerForm!: NgForm;
  
  email = '';
  password = '';
  confirmPassword = '';
  username = '';
  role = "";

  errors: any = {};
  generalError = '';
  submitted = false;

  passwordCriteria = {
  hasLowercase: false,
  hasUppercase: false,
  hasNumber: false,
  hasSpecial: false,
  minLength: false,
  notEmail: false,
};

  constructor(
    private authService: AuthService, 
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  register() {
    this.submitted = true;
    this.errors = {};
    this.generalError = '';

    // Frontend-Validierung (required-Felder)
    if (this.registerForm.invalid) {
      return;
    }
    
    // Passwort Match Prüfung
    if (this.password !== this.confirmPassword) {
      this.errors.confirmPassword = ["Passwörter stimmen nicht überein"];
      return;
    }

    // An Backend senden
    this.authService.register(this.email, this.password, this.username, this.role)
      .subscribe({
        next: (res) => {
          this.router.navigate(['/check-email'], { queryParams: { email: this.email } });

        },
        error: (err) => {
          if (err.error) {
            this.errors = err.error;
            console.log("Backend errors:", this.errors);
             this.cdr.detectChanges(); 
          } else {
            this.generalError = err.error?.message || 'Etwas ist schiefgelaufen';
              this.cdr.detectChanges(); 
          }
         
        }
      });
  }

  // Wird bei jeder Eingabe aufgerufen
  onInputChange() {
    this.submitted = false;
    this.checkPasswordCriteria();
  }

checkPasswordCriteria() {
  const pwd = this.password;
  this.passwordCriteria.hasLowercase = /[a-z]/.test(pwd);
  this.passwordCriteria.hasUppercase = /[A-Z]/.test(pwd);
  this.passwordCriteria.hasNumber = /[0-9]/.test(pwd);
  this.passwordCriteria.hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
  this.passwordCriteria.minLength = pwd.length >= 8;
  this.passwordCriteria.notEmail =  pwd.length > 0 ? (this.email ? !pwd.includes(this.email) : true) : false;
}
}