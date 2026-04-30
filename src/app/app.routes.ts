// src/app/app.routes.ts — FINAL

import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'register/jobseeker',
    loadComponent: () => import('./pages/user-registration/user-registration.page').then(m => m.UserRegistrationPage)
  },
  {
    path: 'register/employer',
    loadComponent: () => import('./pages/employer-registration/employer-registration.page').then(m => m.EmployerRegistrationPage)
  },
  // ── Job Seeker ──
  {
    path: 'user/profile',
    loadComponent: () => import('./pages/user-profile/user-profile.page').then(m => m.UserProfilePage)
  },
  {
    path: 'user/find',
    loadComponent: () => import('./pages/user-find/user-find.page').then(m => m.UserFindPage)
  },
  // ── Employer / Admin ──
  {
    path: 'admin/profile',
    loadComponent: () => import('./pages/admin-profile/admin-profile.page').then(m => m.AdminProfilePage)
  },
  {
    path: 'admin/post',
    loadComponent: () => import('./pages/admin-post/admin-post.page').then(m => m.AdminPostPage)
  },
  {
    path: 'admin/dashboard',
    loadComponent: () => import('./home/home.page').then(m => m.HomePage)
  }
];