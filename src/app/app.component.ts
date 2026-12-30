
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  template: `
    @if (auth.user()) {
      <div class="app-layout">

        <aside class="sidebar">
          <div class="brand">
            <div class="brand-icon">FS</div>
            <div class="brand-text">
              <h2>FÚTBOL SCOUT</h2>
              <small>Centro de scouting</small>
            </div>
          </div>

          <div class="menu-title">SISTEMA OPERATIVO</div>

          <nav class="navigation">
            <a routerLink="/" routerLinkActive="active"
               [routerLinkActiveOptions]="{ exact: true }">
              <i class="bi bi-grid"></i>
              <span>Dashboard</span>
            </a>

            <a routerLink="/jugadores" routerLinkActive="active">
              <i class="bi bi-people"></i>
              <span>Talentos</span>
            </a>

            <a routerLink="/jugadores/nuevo" routerLinkActive="active">
              <i class="bi bi-person-plus"></i>
              <span>Registrar jugador</span>
            </a>

            <a routerLink="/convocatorias" routerLinkActive="active">
              <i class="bi bi-calendar-event"></i>
              <span>Convocatorias</span>
            </a>

            <a routerLink="/escuelas" routerLinkActive="active">
              <i class="bi bi-mortarboard"></i>
              <span>Escuelas de fútbol</span>
            </a>

            <a routerLink="/convocatorias-escuelas" routerLinkActive="active">
              <i class="bi bi-megaphone"></i>
              <span>Convocatorias a escuelas</span>
            </a>

            <a routerLink="/evaluaciones" routerLinkActive="active">
              <i class="bi bi-clipboard2-pulse"></i>
              <span>Evaluaciones</span>
            </a>

            <a routerLink="/reportes" routerLinkActive="active">
              <i class="bi bi-bar-chart"></i>
              <span>Reportes</span>
            </a>
          </nav>

          <div class="sidebar-footer">
            <div class="user-info">
              <div class="avatar">
                {{ auth.user()?.name?.charAt(0) || 'U' }}
              </div>

              <div class="user-data">
                <strong>{{ auth.user()?.name }}</strong>
                <small>{{ auth.user()?.role }}</small>
              </div>
            </div>

            <button type="button" class="logout" (click)="logout()">
              <i class="bi bi-box-arrow-right"></i>
              <span>Cerrar sesión</span>
            </button>
          </div>
        </aside>

        <main class="main-content">
          <header class="topbar">
            <div class="topbar-title">
              <strong>Plataforma de captación</strong>
              <small>Centro de scouting deportivo</small>
            </div>

            <div class="system-status">
              <span class="status-dot"></span>
              <span>Sistema operativo</span>
            </div>
          </header>

          <section class="page-container">
            <router-outlet></router-outlet>
          </section>
        </main>

      </div>
    } @else {
      <router-outlet></router-outlet>
    }
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      min-height: 100vh;
      font-family: 'DM Sans', sans-serif;
      color: #17231e;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .app-layout {
      display: flex;
      width: 100%;
      min-height: 100vh;
      background: #f5f7f5;
    }

    .sidebar {
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      width: 255px;
      height: 100vh;
      padding: 25px 16px;
      overflow-x: hidden;
      overflow-y: auto;
      background: #153d2d;
      color: #fff;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 5px 8px 32px;
    }

    .brand-icon {
      display: grid;
      place-items: center;
      flex: 0 0 42px;
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: #b8e45b;
      color: #153d2d;
      font-weight: 900;
      font-size: 14px;
    }

    .brand-text { min-width: 0; }

    .brand h2 {
      margin: 0;
      font-size: 14px;
      font-weight: 900;
      white-space: nowrap;
    }

    .brand small {
      display: block;
      margin-top: 3px;
      color: #c1d1c8;
      font-size: 11px;
    }

    .menu-title {
      padding: 12px 10px;
      color: #9eb6a8;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 1.2px;
      white-space: nowrap;
    }

    .navigation {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .navigation a {
      display: flex;
      align-items: center;
      gap: 13px;
      width: 100%;
      min-height: 44px;
      padding: 12px;
      border-radius: 9px;
      text-decoration: none;
      color: #d2ded7;
      font-size: 13px;
      font-weight: 500;
      transition: background .2s ease, color .2s ease;
    }

    .navigation a i {
      flex: 0 0 20px;
      width: 20px;
      font-size: 17px;
      text-align: center;
    }

    .navigation a span { min-width: 0; }

    .navigation a:hover,
    .navigation a.active {
      background: #287c54;
      color: #fff;
    }

    .sidebar-footer {
      margin-top: auto;
      padding-top: 25px;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 5px;
      border-top: 1px solid #426453;
    }

    .avatar {
      display: grid;
      place-items: center;
      flex: 0 0 35px;
      width: 35px;
      height: 35px;
      border-radius: 50%;
      background: #b8e45b;
      color: #153d2d;
      font-size: 13px;
      font-weight: 800;
    }

    .user-data {
      display: flex;
      flex-direction: column;
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .user-data strong { font-size: 12px; }

    .user-data small {
      margin-top: 3px;
      color: #b9c9c0;
      font-size: 10px;
    }

    .logout {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 12px 8px;
      border: 0;
      border-radius: 7px;
      background: transparent;
      color: #d2ded7;
      cursor: pointer;
      text-align: left;
      font-size: 12px;
    }

    .logout i { font-size: 16px; }

    .logout:hover {
      background: rgba(255, 255, 255, .08);
      color: #fff;
    }

    .main-content {
      width: calc(100% - 255px);
      min-width: 0;
      min-height: 100vh;
      margin-left: 255px;
    }

    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      width: 100%;
      min-height: 70px;
      padding: 12px 32px;
      background: #fff;
      border-bottom: 1px solid #e8ede9;
    }

    .topbar-title {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }

    .topbar-title strong {
      color: #17231e;
      font-size: 14px;
      font-weight: 800;
    }

    .topbar-title small {
      color: #7d8982;
      font-size: 11px;
    }

    .system-status {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #287c54;
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
    }

    .status-dot {
      flex: 0 0 8px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #39a76b;
    }

    .page-container {
      display: block;
      width: 100%;
      min-width: 0;
      min-height: calc(100vh - 70px);
      margin: 0;
      padding: 32px 38px 40px;
    }

    .page-container > * { max-width: 100%; }

    @media (max-width: 1050px) {
      .sidebar {
        width: 220px;
        padding: 24px 14px;
      }

      .main-content {
        width: calc(100% - 220px);
        margin-left: 220px;
      }

      .topbar {
        padding-right: 24px;
        padding-left: 24px;
      }

      .page-container { padding: 26px 24px 32px; }
    }

    @media (max-width: 800px) {
      .sidebar {
        width: 75px;
        padding: 15px 8px;
      }

      .brand {
        justify-content: center;
        padding: 5px 0 25px;
      }

      .brand-text,
      .menu-title,
      .navigation a span,
      .user-data,
      .logout span {
        display: none;
      }

      .navigation a {
        justify-content: center;
        padding: 14px 5px;
      }

      .navigation a i {
        flex-basis: auto;
        width: auto;
        font-size: 19px;
      }

      .user-info {
        justify-content: center;
        padding-right: 0;
        padding-left: 0;
      }

      .logout {
        justify-content: center;
        padding: 12px 0;
      }

      .main-content {
        width: calc(100% - 75px);
        margin-left: 75px;
      }

      .topbar {
        gap: 10px;
        padding: 12px 18px;
      }

      .page-container { padding: 22px 20px 28px; }
    }

    @media (max-width: 520px) {
      .sidebar {
        width: 60px;
        padding: 12px 5px;
      }

      .main-content {
        width: calc(100% - 60px);
        margin-left: 60px;
      }

      .topbar {
        align-items: flex-start;
        flex-direction: column;
        justify-content: center;
        gap: 7px;
        padding: 12px;
      }

      .topbar-title strong { font-size: 12px; }

      .topbar-title small,
      .system-status { font-size: 10px; }

      .page-container { padding: 18px 12px 24px; }
    }
  `]
})
export class AppComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
