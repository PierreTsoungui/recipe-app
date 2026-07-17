import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Recipe } from '../models/recipe.model';

@Injectable({
  providedIn: 'root'
})
export class RecipeService {

  private apiUrl = '/api';

  constructor(private http: HttpClient) {}

  getAllRecipes(): Observable<Recipe[]> {
    return this.http.get<Recipe[]>(`${this.apiUrl}/recipes`);
  }

  searchRecipes(title: string): Observable<Recipe[]> {
    return this.http.get<Recipe[]>(`${this.apiUrl}/recipes/search?title=${title}`);
  }

  getRecipeById(id: number): Observable<Recipe> {
    return this.http.get<Recipe>(`${this.apiUrl}/recipes/${id}`);
  }

  deleteRecipe(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/recipes/${id}`, {
      withCredentials: true
    });
  }

  createRecipe(recipeData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/recipes`, recipeData, {
      withCredentials: true
    });
  }

  updateRecipe(id: number, recipeData: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/recipes/${id}`, recipeData, {
      withCredentials: true
    });
  }

  submitRating(recipeId: number, rating: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/recipes/${recipeId}/rating`, rating , {
      withCredentials: true
    });
  }
  deleteRating(recipeId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/recipes/${recipeId}/rating`, {
      withCredentials: true
    });
  }
 
}
