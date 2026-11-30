import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Panel de publicidad | audito',
    loadComponent: () => import('./features/dashboard/dashboard.page').then((m) => m.DashboardPage),
  },
  { path: '**', redirectTo: '' },
];
