import { Routes } from '@angular/router';
import { Register} from './auth/register/register';
import { CheckEmail} from './auth/check-email/check-email';
import{Login} from './auth/login/login';
import { Home } from './home/home';
import { RecipeEditor } from './recipe-editor/recipe-editor';
export const routes: Routes = [
  { path: 'register', component: Register },
  { path: 'check-email', component: CheckEmail},
  {path:'login',component:Login},
  { path: 'home', component: Home },
  { path: 'create-recipe', component: RecipeEditor },

  { path: 'recipe/edit/:id', component: RecipeEditor },  
  // Optional: Standard-Route und Fallback
  { path: '', redirectTo: '/register', pathMatch: 'full' },
  { path: '**', redirectTo: '/register' }  
];