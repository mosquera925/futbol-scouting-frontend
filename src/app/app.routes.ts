
import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

import { LoginComponent } from './pages/login.component';
import { DashboardComponent } from './pages/dashboard.component';
import { PlayersComponent } from './pages/players.component';
import { PlayerFormComponent } from './pages/player-form.component';
import { PlayerDetailComponent } from './pages/player-detail.component';
import { PublicRegistrationComponent } from './pages/public-registration.component';
import { TrialsComponent } from './pages/trials.component';
import { EvaluationsComponent } from './pages/evaluations.component';
import { ReportsComponent } from './pages/reports.component';

// Nuevos módulos
import { SchoolsComponent } from './pages/schools.component';
import { SchoolConvocationsComponent } from './pages/school-convocations.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'inscripcion',
    component: PublicRegistrationComponent
  },
  {
    path: 'evaluaciones',
    canActivate: [authGuard],
    component: EvaluationsComponent
  },
  {
    path: 'reportes',
    canActivate: [authGuard],
    component: ReportsComponent
  },
  {
    path: 'convocatorias',
    canActivate: [authGuard],
    component: TrialsComponent
  },
  {
    path: 'escuelas',
    canActivate: [authGuard],
    component: SchoolsComponent
  },
  {
    path: 'convocatorias-escuelas',
    canActivate: [authGuard],
    component: SchoolConvocationsComponent
  },
  {
    path: 'jugadores/nuevo',
    canActivate: [authGuard],
    component: PlayerFormComponent
  },
  {
    path: 'jugadores/:id/editar',
    canActivate: [authGuard],
    component: PlayerFormComponent
  },
  {
    path: 'jugadores/:id',
    canActivate: [authGuard],
    component: PlayerDetailComponent
  },
  {
    path: 'jugadores',
    canActivate: [authGuard],
    component: PlayersComponent
  },
  {
    path: '',
    canActivate: [authGuard],
    component: DashboardComponent
  }
];
