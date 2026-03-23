import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RecipeService {

  constructor(private http: HttpClient) {}

  getAllRecipes(): Observable<any[]> {
    return this.http.get<any[]>('/api/recipes');
  }

  searchRecipes(title: string): Observable<any[]> {
    return this.http.get<any[]>(`/api/recipes/search?title=${title}`);
  }

  getRecipeById(id: number): Observable<any> {
    return this.http.get(`/api/recipes/${id}`);
  }

  deleteRecipe(id: number): Observable<any> {
    return this.http.delete(`/api/recipes/${id}`, { withCredentials: true });
  }
}