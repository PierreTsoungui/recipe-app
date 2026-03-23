import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './navigation.html',
  styleUrls: ['./navigation.css']
})
export class Navigation implements OnInit {
  searchQuery: string = '';
  isWriter: boolean = false;
  isLoggedIn: boolean = false;
  currentUser: any = null;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Prüfen ob User eingeloggt ist
    this.checkAuthStatus();
  }

  checkAuthStatus(): void {
    // Versuche den aktuellen User vom Backend zu laden
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.currentUser = user;
        this.isLoggedIn = true;
        this.isWriter = user?.role === 'WRITER';
        console.log('User logged in:', this.currentUser);
      },
      error: (err) => {
       
        this.isLoggedIn = false;
        this.isWriter = false;
        this.currentUser = null;
        console.log('User not logged in');
      }
    });
  }

  searchRecipes(): void {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/search'], { queryParams: { q: this.searchQuery } });
    }
  }

  goToCreate(): void {
    this.router.navigate(['/recipe/new']);
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  goToRegister(): void {
    this.router.navigate(['/register']);
  }

  goToProfile(): void {
    this.router.navigate(['/profile']);
  }

  goToHome(): void {
    this.router.navigate(['/']);
  }

  logout(): void {
    // Logout - Token löschen und Session beenden
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.isLoggedIn = false;
    this.isWriter = false;
    this.currentUser = null;
    
    // Navigiere zur Startseite
    this.router.navigate(['/']);
    
    console.log('Successfully logged out');
  }
}