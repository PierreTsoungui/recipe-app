import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RecipeService } from '../services/recipe.service';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Recipe } from '../models/recipe.model';
import { DurationPipe } from '../pipes/duration.pipe';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, DurationPipe],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit {
  private recipeService = inject(RecipeService);
  private router = inject(Router);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  recipes: Recipe[] = [];
  loading: boolean = true;
  error: string | null = null;
  currentUserId: number | null = null;

  ngOnInit() {
    this.loadRecipes();
    this.getCurrentUser();
  }

  private getCurrentUser(): void {
    this.authService.user$.subscribe(user => {
      this.currentUserId = user?.id || null;
    });
  }

  loadRecipes(): void {
    console.log('1. loadRecipes gestartet, loading =', this.loading);

    this.recipeService.getAllRecipes().subscribe({
      next: (data) => {
        console.log('2. next() wurde ausgeführt');
        this.recipes = data;
        this.loading = false;
        this.cdr.detectChanges();
        console.log('3. loading =', this.loading);
      },
      error: (err) => {
        console.log('2. error() wurde ausgeführt');
        this.error = 'Failed to load recipes. Please try again later.';
        this.loading = false;
        this.cdr.detectChanges();
        console.log('3. loading =', this.loading);
      },
      complete: () => {
        console.log('4. complete() wurde ausgeführt');
      }
    });
  }

  isOwner(recipe: Recipe): boolean {
    return !!(this.currentUserId && recipe.userId === this.currentUserId);
  }

  goToRecipeDetail(id: number): void {
    this.router.navigate(['/recipes', id]);
  }

  goToEditRecipe(id: number): void {
    this.router.navigate(['/recipe/edit', id]);
  }
}
