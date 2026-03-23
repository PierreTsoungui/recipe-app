import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { RecipeService } from '../services/recipe.service';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit {
 recipes: any[] = [];
  searchQuery: string = '';
  isWriter: boolean = false;
  loading: boolean = false;
  error: string | null = null;
  isLoggedIn:boolean= false;

constructor(
  private recipeService: RecipeService,
  private authService: AuthService,
  private router: Router
) {}

ngOnInit() {
  this.loadUser();
  this.loadRecipes();
}

loadUser() {
  this.authService.getCurrentUser().subscribe({
    next: (user) => {
      this.isLoggedIn = true;
      this.isWriter = user.role === 'WRITER';
    },
    error: () => {
      this.isLoggedIn = false;
      this.isWriter = false;
    }
  });
}

  loadRecipes() {
    this.loading = true;
    this.error = null;
    this.recipeService.getAllRecipes().subscribe({
      next: (data) => {
        this.recipes = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load recipes. Please try again later.';
        this.loading = false;
        console.error('Error loading recipes:', err);
      }
    });
  }

  searchRecipes() {
    if (!this.searchQuery.trim()) {
      this.loadRecipes();
      return;
    }
    
    this.loading = true;
    this.error = null;
    this.recipeService.searchRecipes(this.searchQuery).subscribe({
      next: (data) => {
        this.recipes = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Search failed. Please try again later.';
        this.loading = false;
        console.error('Error searching recipes:', err);
      }
    });
  }
  //  Navigation zur Detailseite
  goToRecipe(id: number) {
    this.router.navigate(['/recipes', id]);
  }

  //  Navigation Create Page
  goToCreate() {
    this.router.navigate(['/recipes/create']);
  }
}