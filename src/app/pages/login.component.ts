import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import Swal from 'sweetalert2';
import { AuthService } from '../core/auth.service';
@Component({
  standalone: true, imports: [FormsModule, NgIf, RouterLink],
  template: `
  <div class="login-page">
    <div class="login-visual">
      <div class="visual-overlay"></div><div class="visual-content">
        <div class="brand brand-white"><span class="brand-mark"><i class="bi bi-trophy-fill"></i></span><span>FÚTBOL<span class="brand-light">SCOUT</span><small>TALENT MANAGEMENT</small></span></div>
        <div class="hero-copy"><span class="eyebrow"><span class="live-dot"></span> IDENTIFICANDO EL PRÓXIMO TALENTO</span><h1>El talento<br>merece ser<br><em>descubierto.</em></h1><p>Conectamos oportunidades con el futuro del fútbol.</p></div>
        <div class="visual-footer"><span>SCOUTING · EVALUACIÓN · DESARROLLO</span><span>© 2026 FÚTBOL SCOUT</span></div>
      </div>
    </div>
    <div class="login-panel"><div class="login-box"><div class="mobile-brand brand"><span class="brand-mark"><i class="bi bi-trophy-fill"></i></span><span>FÚTBOL<span class="brand-light">SCOUT</span></span></div>
      <span class="eyebrow text-green">BIENVENIDO DE NUEVO</span><h2>Iniciar sesión</h2><p class="muted mb-4">Ingresa tus credenciales para acceder a la plataforma.</p>
      <form (ngSubmit)="submit()" #f="ngForm">
        <label>Correo electrónico</label><div class="field-wrap"><i class="bi bi-envelope"></i><input type="email" name="email" [(ngModel)]="email" placeholder="nombre@institucion.com" required email></div>
        <label>Contraseña</label><div class="field-wrap"><i class="bi bi-lock"></i><input [type]="show?'text':'password'" name="password" [(ngModel)]="password" placeholder="Ingresa tu contraseña" required><button type="button" class="show-pass" (click)="show=!show"><i class="bi" [class.bi-eye]="!show" [class.bi-eye-slash]="show"></i></button></div>
        <button class="btn-primary w-100 mt-3" [disabled]="loading || f.invalid">{{loading?'Ingresando...':'Ingresar a la plataforma'}} <i class="bi bi-arrow-right"></i></button>
      </form><div class="login-bottom">¿Eres jugador? <a routerLink="/inscripcion">Registra tu talento aquí</a></div>
    </div><div class="login-copyright">Una plataforma para descubrir el futuro del fútbol.</div></div>
  </div>`
})
export class LoginComponent {
  private auth = inject(AuthService); private router = inject(Router);
  email = ''; password = ''; show = false; loading = false;
  submit() {
    this.loading = true;
    this.auth.login(this.email, this.password).subscribe({
      next: () => { this.loading = false; this.router.navigate(['/']); },
      error: err => { this.loading = false; Swal.fire('No se pudo ingresar', err.error?.message || 'Verifica tus credenciales', 'error'); }
    });
  }
}
