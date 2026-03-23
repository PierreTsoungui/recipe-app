import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { RecipeService } from '../services/recipe.service';
import { AuthService } from '../services/auth.service';

import { Recipe } from '../models/recipe.model';

@Component({
  selector: 'app-recipe-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './recipe-detail.html',
  styleUrls: ['./recipe-detail.css']
})
export class RecipeDetail implements OnInit {
  recipe: Recipe | null = null;
  isOwner: boolean = false;
  loading: boolean = true;
  error: string | null = null;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const recipeId = this.route.snapshot.paramMap.get('id');
    if (recipeId) {
      this.loadRecipe(recipeId);
    } else {
      this.error = 'No recipe ID provided';
      this.loading = false;
    }
  }

  loadRecipe(id: string): void {
    this.recipeService.getRecipeById(Number(id)).subscribe({
      next: (recipe) => {
        this.recipe = recipe;
        this.checkOwnership();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error loading recipe';
        this.loading = false;
        console.error('Error:', err);
      }
    });
  }

  checkOwnership(): void {
     this.authService.getCurrentUser().subscribe({
      next: (res) => {
    
        this.isOwner = res?.id === this.recipe?.ownerId;
      },
      error: (err) => {
         console.error('Fehler beim Laden des Benutzers', err);
     } 
   });
  }

  editRecipe(): void {
    this.router.navigate(['/recipe-editor', this.recipe?.id]);
  }


  deleteRecipe(): void {
    if (confirm('Are you sure you want to delete this recipe?')) {
      this.recipeService.deleteRecipe(Number(this.recipe!.id!)).subscribe({
        next: () => {
          alert('Recipe deleted successfully');
          this.router.navigate(['/recipes']);
        },
        error: (err) => {
          alert('Error deleting recipe');
          console.error('Error:', err);
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/recipes']);
  }
}