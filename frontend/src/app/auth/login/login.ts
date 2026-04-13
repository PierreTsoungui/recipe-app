import { ChangeDetectorRef, Component ,ViewChild} from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
})
export class Login {
@ViewChild('loginForm') loginForm!: NgForm;
  username: string = '';
  password: string = '';
  generalError: string = '';
  submitted : boolean = false;
  constructor(
    private authService: AuthService,
    private router: Router,
    private cd :ChangeDetectorRef
  ) {}

  login(){
    this.generalError = '';
    this.submitted = true;
    if(this.loginForm.invalid){
      this.submitted = false;
      return;
    }
    this.authService.login(this.username, this.password).subscribe({
      next: (res) => {
        this.router.navigate(['/home']);
      },
      error: (err) => {
       console.log(err.message);
        this.generalError  = err.error?.message || err.message || 'Login fehlgeschlagen';
         this.submitted= false;
         this.cd.detectChanges()
      }
    });
  }
   onInputChange() {
    this.generalError = '';
  }
}
