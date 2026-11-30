import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'audito | Auditoría RGPD, NIS2 e ISO 27001',
    loadComponent: () => import('./features/landing/landing.page').then((m) => m.LandingPage),
  },
  {
    path: 'privacidad',
    title: 'Política de privacidad y cookies | audito',
    loadComponent: () => import('./features/legal/privacy.page').then((m) => m.PrivacyPage),
  },
  {
    path: 'aviso-legal',
    title: 'Aviso legal | audito',
    loadComponent: () =>
      import('./features/legal/legal-notice.page').then((m) => m.LegalNoticePage),
  },
  { path: '**', redirectTo: '' },
];
