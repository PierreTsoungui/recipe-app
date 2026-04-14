import { Routes } from '@angular/router';
import { Register } from './auth/register/register';
import { CheckEmail } from './auth/check-email/check-email';
import { Login } from './auth/login/login';
import { Home } from './home/home';
import { RecipeEditor } from './recipe-editor/recipe-editor';
import {RecipeDetail} from  './recipe-detail/recipe-detail';
export const routes: Routes = [
  { path: 'register', component: Register },
  { path: 'check-email', component: CheckEmail },
  { path: 'verify-email/:token', component: CheckEmail },
  { path: 'login', component: Login },
  { path: 'home', component: Home },
  { path: 'recipe/new', component: RecipeEditor },
  { path: 'recipe/edit/:id', component: RecipeEditor },
  {path:'recipes/:id', component:RecipeDetail},
  { path: '', redirectTo: 'register', pathMatch: 'full' },
  { path: '**', redirectTo: 'register' }
];
