import { ChangeDetectorRef, Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { RecipeService } from '../services/recipe.service';
import { AuthService } from '../services/auth.service';
import { Recipe } from '../models/recipe.model';
import { DurationPipe } from '../pipes/duration.pipe';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-recipe-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, DurationPipe],
  templateUrl: './recipe-detail.html',
  styleUrls: ['./recipe-detail.css']
})
export class RecipeDetail implements OnInit, OnDestroy {
  recipe: Recipe | null = null;
  isOwner = false;
  loading = true;
  error: string | null = null;
  deleteError: string | null = null;
  private subscriptions = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const recipeId = this.route.snapshot.paramMap.get('id');

    if (!recipeId) {
      this.error = 'No recipe ID provided';
      this.loading = false;
      return;
    }

    this.loadRecipe(recipeId);
    this.subscriptions.add(
      this.authService.user$.subscribe(() => {
        if (this.recipe) {
          this.checkOwnership();
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadRecipe(id: string): void {
    this.recipeService.getRecipeById(Number(id)).subscribe({
      next: (recipe) => {
        this.recipe = recipe;
        this.loading = false;
        this.userRating = recipe.userRating;
        console.log('Loaded recipe:', recipe.userRating);
        this.checkOwnership();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err.error?.message || 'Error loading recipe';
        this.loading = false;
        console.error('Error:', err);
      }
    });
  }

  checkOwnership(): void {
    const currentUser = this.authService.getUser();
    this.isOwner = !!(currentUser && this.recipe &&
      (currentUser.id === this.recipe.userId));
  }

  editRecipe(): void {
    if (!this.recipe?.id) return;
    this.router.navigate(['/recipe/edit', this.recipe.id]);
  }

  deleteRecipe(): void {
    if (!this.recipe?.id) return;
    this.deleteError = null;

    if (confirm('Are you sure you want to delete this recipe?')) {
      this.recipeService.deleteRecipe(Number(this.recipe.id)).subscribe({
        next: () => {
          this.router.navigate(['/home']);
        },
        error: (err) => {
          this.deleteError = err.error?.message || 'Failed to delete recipe';
          console.error('Error:', err);
          this.cdr.detectChanges();
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }



  
userRating: number = 0;
selectedRating: number = 0;
isEditingRating: boolean = false;
hoverRating: number = 0; 
selectRating(star: number) {
  this.selectedRating = star;
}

submitRating() {
  if (this.selectedRating === 0) return;
  
  this.recipeService.submitRating(this.recipe!.id, this.selectedRating).subscribe({
    next: () => {
      this.userRating = this.selectedRating;
      console.log('Submitted rating:', this.userRating);
      this.isEditingRating = false;
      // Aktualisiere die durchschnittliche Bewertung und die Anzahl der Bewertungen
      this.updateRecipeRating();
    },
    error: (err) => {
      console.error('Error submitting rating:', err);
      this.error = err.error?.message || 'Failed to submit rating';
      this.cdr.detectChanges();
    }
})
}
  

deleteUserRating() {
  this.recipeService.deleteRating(this.recipe!.id).subscribe({
    next: () => {
      this.userRating = 0;
      this.selectedRating = 0;
      // Aktualisiere die durchschnittliche Bewertung und die Anzahl der Bewertungen
        this.updateRecipeRating();
      
    },
    error: (err) => {
      console.error('Error deleting rating:', err);
      this.error = err.error?.message || 'Failed to delete rating';
      this.cdr.detectChanges();
    }
  });
  
}

startEditingRating() {
  this.selectedRating = this.userRating;
  this.isEditingRating = true;
}

cancelEditing() {
  this.selectedRating = 0;
  this.isEditingRating = false;
}

// Aktualisiere die durchschnittliche Bewertung und die Anzahl der Bewertungen
updateRecipeRating() {
  this.recipeService.getRecipeById(this.recipe!.id).subscribe(updatedRecipe => {
  this.recipe!.avgRating = updatedRecipe.avgRating;
  console.log('Updated avgRating:', updatedRecipe.avgRating);
  this.recipe!.ratingCount = updatedRecipe.ratingCount;
  this.recipe!.userRating = updatedRecipe.userRating;
  console.log('Updated userRating:', updatedRecipe.userRating);
  this.cdr.detectChanges();
  });
}
}
