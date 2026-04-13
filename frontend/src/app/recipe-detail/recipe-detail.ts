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
}
