import { Routes } from '@angular/router';
import { Register} from './auth/register/register';
import { CheckEmail} from './auth/check-email/check-email';
import{Login} from './auth/login/login';
export const routes: Routes = [
  { path: 'register', component: Register },
  { path: 'check-email', component: CheckEmail},
  {path:'login',component:Login},


  // Optional: Standard-Route und Fallback
  { path: '', redirectTo: '/register', pathMatch: 'full' },
  { path: '**', redirectTo: '/register' }  
];