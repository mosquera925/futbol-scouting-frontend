
import { Component, inject, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../core/api.config';
import Swal from 'sweetalert2';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, NgFor, NgIf],
  template: `
  <div class="public-page">
    <nav class="public-nav">
      <a routerLink="/login" class="brand">
        <span class="brand-mark"><i class="bi bi-trophy-fill"></i></span>
        <span>FÚTBOL<span class="brand-light">SCOUT</span></span>
      </a>
      <a routerLink="/login" class="btn-outline">Acceso del personal</a>
    </nav>

    <header class="public-hero">
      <span class="eyebrow">TU OPORTUNIDAD COMIENZA AQUÍ</span>
      <h1>El próximo talento<br><em>puedes ser tú.</em></h1>
      <p>Completa tu inscripción y permite que nuestro equipo conozca tu talento futbolístico.</p>
      <div class="hero-line"></div>
    </header>

    <form class="public-form" (ngSubmit)="submit()" #f="ngForm" novalidate>
      <div class="form-heading">
        <span class="form-icon"><i class="bi bi-person-vcard"></i></span>
        <div>
          <h2>Inscripción de jugador</h2>
          <p>Completa los datos para formar parte de nuestra base de talentos.</p>
        </div>
      </div>

      <div class="required-note"><span>*</span> Campos obligatorios</div>

      <h3 class="section-title"><span>01</span> Información personal</h3>
      <div class="form-grid">
        <div class="field">
          <label>Nombres <span>*</span></label>
          <input class="form-control" name="firstName" [(ngModel)]="data.firstName" required maxlength="80">
        </div>
        <div class="field">
          <label>Apellidos <span>*</span></label>
          <input class="form-control" name="lastName" [(ngModel)]="data.lastName" required maxlength="80">
        </div>
        <div class="field">
          <label>Cédula o identificación</label>
          <input class="form-control" name="identification" [(ngModel)]="data.identification">
        </div>
        <div class="field">
          <label>Fecha de nacimiento <span>*</span></label>
          <input type="date" class="form-control" name="birthDate" [(ngModel)]="data.birthDate" [max]="today" required>
        </div>
        <div class="field">
          <label>Nacionalidad</label>
          <input class="form-control" name="nationality" [(ngModel)]="data.nationality">
        </div>
        <div class="field">
          <label>Correo electrónico</label>
          <input type="email" class="form-control" name="email" [(ngModel)]="data.email">
        </div>
        <div class="field">
          <label>Teléfono</label>
          <input class="form-control" name="phone" [(ngModel)]="data.phone">
        </div>
      </div>

      <h3 class="section-title"><span>02</span> Dirección y ubicación</h3>
      <div class="form-grid">
        <div class="field">
          <label>Provincia</label>
          <input class="form-control" name="province" [(ngModel)]="data.province">
        </div>
        <div class="field">
          <label>Ciudad</label>
          <input class="form-control" name="city" [(ngModel)]="data.city">
        </div>
        <div class="field">
          <label>Cantón</label>
          <input class="form-control" name="canton" [(ngModel)]="data.canton">
        </div>
        <div class="field">
          <label>Sector / barrio</label>
          <input class="form-control" name="sector" [(ngModel)]="data.sector">
        </div>
        <div class="field full">
          <label>Calle principal</label>
          <input class="form-control" name="street" [(ngModel)]="data.street">
        </div>
        <div class="field full">
          <label>Calle secundaria</label>
          <input class="form-control" name="secondaryStreet" [(ngModel)]="data.secondaryStreet">
        </div>
        <div class="field full">
          <label>Referencia de ubicación</label>
          <textarea class="form-control" name="reference" [(ngModel)]="data.reference" rows="2" placeholder="Casa, edificio, punto de referencia..."></textarea>
        </div>
      </div>

      <h3 class="section-title"><span>03</span> Información deportiva</h3>
      <div class="form-grid">
        <div class="field">
          <label>Posición principal <span>*</span></label>
          <select class="form-select" name="position" [(ngModel)]="data.position" required>
            <option value="">Seleccionar posición</option>
            <option *ngFor="let p of positions" [value]="p">{{p}}</option>
          </select>
        </div>
        <div class="field">
          <label>Pierna dominante</label>
          <select class="form-select" name="dominantFoot" [(ngModel)]="data.dominantFoot">
            <option value="">Seleccionar</option>
            <option value="Derecho">Derecho</option>
            <option value="Izquierdo">Izquierdo</option>
            <option value="Ambos">Ambos</option>
          </select>
        </div>
        <div class="field">
          <label>Estatura (cm)</label>
          <input type="number" class="form-control" name="heightCm" [(ngModel)]="data.heightCm" min="50" max="250">
        </div>
        <div class="field">
          <label>Peso (kg)</label>
          <input type="number" class="form-control" name="weightKg" [(ngModel)]="data.weightKg" min="10" max="200">
        </div>
        <div class="field">
          <label>Club actual</label>
          <input class="form-control" name="currentClub" [(ngModel)]="data.currentClub">
        </div>
        <div class="field">
          <label>Categoría</label>
          <input class="form-control" name="category" [(ngModel)]="data.category" placeholder="Ej. Sub-15, Sub-17, Primera">
        </div>
        <div class="field">
          <label>Años de experiencia</label>
          <input type="number" class="form-control" name="experienceYears" [(ngModel)]="data.experienceYears" min="0" max="50">
        </div>
        <div class="field full">
          <label>Experiencia u observaciones deportivas</label>
          <textarea class="form-control" name="notes" [(ngModel)]="data.notes" rows="3" placeholder="Cuéntanos sobre tu trayectoria deportiva..."></textarea>
        </div>
      </div>

      <h3 class="section-title"><span>04</span> Fotografía y material audiovisual</h3>
      <div class="form-grid">
        <div class="field full">
          <label>Fotografía principal</label>
          <input type="file" class="form-control" accept="image/jpeg,image/png,image/webp" (change)="onPhotoSelected($event)">
          <small>JPG, PNG o WEBP. Máximo 3 MB.</small>
          <div class="file-preview" *ngIf="photoPreview">
            <img [src]="photoPreview" alt="Fotografía del jugador">
            <button type="button" class="btn-remove" (click)="removePhoto()">Quitar fotografía</button>
          </div>
        </div>
        <div class="field full">
          <label>Galería de fotografías</label>
          <input type="file" class="form-control" accept="image/jpeg,image/png,image/webp" multiple (change)="onGallerySelected($event)">
          <small>Hasta 10 fotografías. Máximo 3 MB por imagen.</small>
          <div class="media-grid" *ngIf="galleryPreviews.length">
            <div class="media-item" *ngFor="let item of galleryPreviews; let i = index">
              <img [src]="item.url" alt="Fotografía de galería">
              <button type="button" class="btn-remove" (click)="removeGallery(i)">Quitar</button>
            </div>
          </div>
        </div>
        <div class="field full">
          <label>Videos de presentación y jugadas</label>
          <input type="file" class="form-control" accept="video/mp4,video/webm,video/quicktime" multiple (change)="onVideosSelected($event)">
          <small>Hasta 8 videos MP4, WEBM o MOV. Máximo 100 MB cada uno.</small>
          <div class="video-list" *ngIf="videos.length">
            <div class="video-item" *ngFor="let video of videos; let i = index">
              <span><i class="bi bi-play-circle"></i> {{video.name}} ({{fileSize(video.size)}})</span>
              <button type="button" class="btn-remove" (click)="removeVideo(i)">Quitar</button>
            </div>
          </div>
        </div>
      </div>

      <h3 class="section-title"><span>05</span> Representante legal</h3>
      <p class="section-description">Si el jugador es menor de edad, estos datos y la autorización son obligatorios.</p>
      <div class="form-grid">
        <div class="field">
          <label>Nombre del representante</label>
          <input class="form-control" name="guardianName" [(ngModel)]="guardian.name">
        </div>
        <div class="field">
          <label>Parentesco</label>
          <input class="form-control" name="guardianRelationship" [(ngModel)]="guardian.relationship" placeholder="Padre, madre, tutor...">
        </div>
        <div class="field">
          <label>Teléfono del representante</label>
          <input class="form-control" name="guardianPhone" [(ngModel)]="guardian.phone">
        </div>
        <div class="field">
          <label>Correo del representante</label>
          <input type="email" class="form-control" name="guardianEmail" [(ngModel)]="guardian.email">
        </div>
        <div class="field full">
          <label class="check-label">
            <input type="checkbox" name="consent" [(ngModel)]="guardian.consent">
            <span>Soy el representante legal y autorizo el registro y tratamiento de los datos del jugador y, cuando corresponda, el uso del material audiovisual para el proceso de captación.</span>
          </label>
        </div>
      </div>

      <button type="submit" class="btn-submit" [disabled]="f.invalid || loading">
        {{loading ? 'Enviando inscripción...' : 'Enviar inscripción'}}
        <i class="bi bi-arrow-right"></i>
      </button>
      <p class="submit-note"><i class="bi bi-shield-check"></i> Tus datos serán utilizados para el proceso de captación y evaluación.</p>
    </form>

    <footer class="public-note">FÚTBOL SCOUT · Plataforma de captación de talentos futbolísticos</footer>
  </div>
  `,
  styles: [`
    :host {
      display: block;
      font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
      color: #17231e;
      font-size: 14px;
      line-height: 1.55;
    }
    * { box-sizing: border-box; }
    .public-page { min-height: 100vh; background: #f4f7f4; padding: 0 24px 48px; }
    .public-nav { max-width: 1120px; height: 82px; margin: auto; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #e1e9e2; }
    .brand { display:flex; align-items:center; gap:11px; color:#153d2d; font-size:19px; font-weight:850; letter-spacing:-.7px; text-decoration:none; }
    .brand-mark { width:38px; height:38px; display:grid; place-items:center; border-radius:11px; background:#153d2d; color:#b8e45b; }
    .brand-light { color:#287c54; }
    .btn-outline { padding:10px 17px; border:1px solid #d6e1d7; border-radius:8px; color:#153d2d; text-decoration:none; font-weight:650; font-size:13px; }
    .public-hero { max-width:850px; margin:58px auto 38px; text-align:center; }
    .eyebrow { color:#287c54; font-size:11px; font-weight:800; letter-spacing:2px; }
    .public-hero h1 { margin:13px 0; color:#153d2d; font-size:clamp(36px,5vw,54px); font-weight:850; letter-spacing:-2px; line-height:1.08; }
    .public-hero h1 em { color:#287c54; font-style:normal; }
    .public-hero p { max-width:570px; margin:0 auto; color:#68766d; font-size:15px; }
    .hero-line { width:55px; height:4px; border-radius:5px; background:#b8e45b; margin:24px auto 0; }
    .public-form { max-width:900px; margin:auto; padding:38px 42px; background:white; border:1px solid #e5ebe5; border-radius:16px; box-shadow:0 12px 40px rgba(21,61,45,.06); }
    .form-heading { display:flex; align-items:center; gap:16px; margin-bottom:22px; }
    .form-icon { width:50px; height:50px; display:grid; place-items:center; background:#edf5ed; color:#287c54; border-radius:12px; font-size:23px; }
    .form-heading h2 { margin:0; color:#153d2d; font-size:23px; font-weight:800; letter-spacing:-.6px; }
    .form-heading p { margin:4px 0 0; color:#7b877e; font-size:13px; }
    .required-note { text-align:right; color:#849087; font-size:11px; margin-bottom:20px; }
    .required-note span, .field label span { color:#d64b42; }
    .section-title { display:flex; align-items:center; gap:12px; margin:30px 0 19px; padding-bottom:12px; border-bottom:1px solid #e9eee9; color:#153d2d; font-size:15px; font-weight:800; letter-spacing:-.2px; }
    .section-title > span { display:grid; place-items:center; width:31px; height:29px; border-radius:7px; background:#edf5ed; color:#287c54; font-size:11px; font-weight:850; }
    .form-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px 20px; }
    .field { min-width:0; display:flex; flex-direction:column; gap:7px; }
    .field.full { grid-column:1/-1; }
    .field label { color:#35483b; font-size:12px; font-weight:750; }
    .field small { color:#879188; font-size:11px; }
    .form-control, .form-select { width:100%; min-height:43px; padding:10px 12px; border:1px solid #dce5dd; border-radius:8px; outline:none; background:#fff; color:#26382c; font-family:inherit; font-size:13px; font-weight:450; transition:border-color .2s,box-shadow .2s; }
    textarea.form-control { min-height:85px; resize:vertical; }
    .form-control:focus, .form-select:focus { border-color:#287c54; box-shadow:0 0 0 3px rgba(40,124,84,.10); }
    input[type=file].form-control { padding:8px; }
    .file-preview { display:flex; align-items:center; gap:15px; margin-top:8px; }
    .file-preview img { width:95px; height:95px; border-radius:10px; object-fit:cover; }
    .media-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(100px,1fr)); gap:12px; margin-top:12px; }
    .media-item { position:relative; }
    .media-item img { width:100%; height:105px; border-radius:9px; object-fit:cover; }
    .btn-remove { border:0; background:#fff0ef; color:#b83f37; padding:7px 10px; border-radius:6px; font-family:inherit; font-size:11px; font-weight:700; cursor:pointer; }
    .media-item .btn-remove { width:100%; margin-top:5px; }
    .video-list { display:grid; gap:8px; margin-top:10px; }
    .video-item { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 12px; background:#f5f8f5; border-radius:8px; color:#536257; font-size:12px; }
    .video-item span { overflow-wrap:anywhere; }
    .check-label { display:flex; align-items:flex-start; gap:11px; padding:14px; border:1px solid #e2eae2; border-radius:9px; background:#f8faf8; color:#59675d !important; font-weight:500 !important; line-height:1.6; }
    .check-label input { margin-top:4px; accent-color:#287c54; flex-shrink:0; }
    .section-description { margin:-8px 0 17px; color:#7b877e; font-size:12px; }
    .btn-submit { width:100%; display:flex; justify-content:center; align-items:center; gap:12px; margin-top:30px; padding:15px; border:0; border-radius:9px; background:#153d2d; color:white; font-family:inherit; font-size:14px; font-weight:800; cursor:pointer; transition:background .2s,transform .2s; }
    .btn-submit:hover:not(:disabled) { background:#287c54; transform:translateY(-1px); }
    .btn-submit:disabled { opacity:.55; cursor:not-allowed; }
    .submit-note { margin:13px 0 0; text-align:center; color:#839087; font-size:11px; }
    .submit-note i { color:#287c54; }
    .public-note { max-width:900px; margin:25px auto 0; text-align:center; color:#89948c; font-size:11px; }
    @media(max-width:650px) {
      .public-page { padding:0 13px 30px; }
      .public-nav { height:68px; }
      .brand { font-size:16px; }
      .btn-outline { padding:8px 10px; font-size:11px; }
      .public-hero { margin:38px auto 28px; }
      .public-hero h1 { letter-spacing:-1px; }
      .public-form { padding:25px 17px; border-radius:12px; }
      .form-heading h2 { font-size:19px; }
      .form-grid { grid-template-columns:1fr; gap:14px; }
      .field.full { grid-column:auto; }
      .section-title { margin-top:25px; }
    }
  `]
})
export class PublicRegistrationComponent implements OnDestroy {
  private http = inject(HttpClient);
  private readonly api = `${API_BASE_URL}/auth/register`;

  today = new Date().toISOString().slice(0, 10);
  loading = false;

  data: any = {
    firstName: '', lastName: '', identification: '', birthDate: '',
    nationality: 'Ecuatoriana', email: '', phone: '', province: '',
    city: '', canton: '', sector: '', street: '', secondaryStreet: '',
    reference: '', position: '', dominantFoot: '', heightCm: '',
    weightKg: '', currentClub: '', category: '', experienceYears: '', notes: ''
  };

  guardian: any = {
    name: '', relationship: '', phone: '', email: '', consent: false
  };

  photo: File | null = null;
  photoPreview: string | null = null;
  gallery: File[] = [];
  galleryPreviews: { file: File; url: string }[] = [];
  videos: File[] = [];

  positions = [
    'Portero', 'Defensa central', 'Lateral', 'Mediocampista',
    'Extremo', 'Delantero', 'Otro'
  ];

  get isMinor(): boolean {
    if (!this.data.birthDate) return false;
    const birth = new Date(this.data.birthDate + 'T00:00:00');
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const month = now.getMonth() - birth.getMonth();
    if (month < 0 || (month === 0 && now.getDate() < birth.getDate())) age--;
    return age < 18;
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!this.validImage(file)) { input.value = ''; return; }
    this.clearPhotoPreview();
    this.photo = file;
    this.photoPreview = URL.createObjectURL(file);
  }

  onGallerySelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selected = Array.from(input.files || []);
    if (!selected.length) return;
    const valid = selected.filter(file => this.validImage(file));
    if (this.gallery.length + valid.length > 10) {
      Swal.fire('Límite de fotografías', 'Puedes cargar máximo 10 fotografías en la galería.', 'warning');
      input.value = '';
      return;
    }
    for (const file of valid) {
      this.gallery.push(file);
      this.galleryPreviews.push({ file, url: URL.createObjectURL(file) });
    }
    input.value = '';
  }

  onVideosSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selected = Array.from(input.files || []);
    if (!selected.length) return;
    const valid = selected.filter(file => this.validVideo(file));
    if (this.videos.length + valid.length > 8) {
      Swal.fire('Límite de videos', 'Puedes cargar máximo 8 videos.', 'warning');
      input.value = '';
      return;
    }
    this.videos.push(...valid);
    input.value = '';
  }

  private validImage(file: File): boolean {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      Swal.fire('Formato no válido', 'Selecciona imágenes JPG, PNG o WEBP.', 'warning');
      return false;
    }
    if (file.size > 3 * 1024 * 1024) {
      Swal.fire('Imagen demasiado grande', `${file.name} supera los 3 MB.`, 'warning');
      return false;
    }
    return true;
  }

  private validVideo(file: File): boolean {
    if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) {
      Swal.fire('Formato no válido', 'Selecciona videos MP4, WEBM o MOV.', 'warning');
      return false;
    }
    if (file.size > 100 * 1024 * 1024) {
      Swal.fire('Video demasiado grande', `${file.name} supera los 100 MB.`, 'warning');
      return false;
    }
    return true;
  }

  removePhoto(): void {
    this.clearPhotoPreview();
    this.photo = null;
  }

  private clearPhotoPreview(): void {
    if (this.photoPreview) URL.revokeObjectURL(this.photoPreview);
    this.photoPreview = null;
  }

  removeGallery(index: number): void {
    const item = this.galleryPreviews[index];
    if (item) URL.revokeObjectURL(item.url);
    this.galleryPreviews.splice(index, 1);
    this.gallery.splice(index, 1);
  }

  removeVideo(index: number): void {
    this.videos.splice(index, 1);
  }

  fileSize(bytes: number): string {
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  submit(): void {
    if (this.loading) return;

    if (!this.data.firstName.trim() || !this.data.lastName.trim() ||
        !this.data.birthDate || !this.data.position) {
      Swal.fire('Datos incompletos', 'Completa nombres, apellidos, fecha de nacimiento y posición.', 'warning');
      return;
    }

    if (this.isMinor &&
        (!this.guardian.name.trim() || !this.guardian.phone.trim() || !this.guardian.consent)) {
      Swal.fire('Datos del representante requeridos',
        'Para inscribir a un menor debes indicar el representante, su teléfono y aceptar la autorización.',
        'warning');
      return;
    }

    const formData = new FormData();

    Object.entries(this.data).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        formData.append(key, String(value).trim());
      }
    });

    formData.append('guardian', JSON.stringify(this.guardian));
    if (this.photo) formData.append('photo', this.photo);
    this.gallery.forEach(file => formData.append('gallery', file));
    this.videos.forEach(file => formData.append('videos', file));

    this.loading = true;

    this.http.post<any>(this.api, formData).subscribe({
      next: response => {
        this.loading = false;
        if (response?.success === false) {
          Swal.fire('No se pudo inscribir', response.message || 'El servidor rechazó el registro.', 'error');
          return;
        }
        Swal.fire({
          title: '¡Inscripción recibida!',
          text: response?.message || 'Tus datos fueron enviados correctamente.',
          icon: 'success',
          confirmButtonText: 'Aceptar'
        }).then(() => this.resetForm());
      },
      error: error => {
        this.loading = false;
        const message = error.error?.message ||
          error.error?.error ||
          (error.status === 0
            ? 'No se pudo conectar con el servidor. Verifica que el backend esté activo y que la URL de la API sea correcta.'
            : `Error del servidor (${error.status}). Revisa la consola del backend.`);
        Swal.fire('No se pudo inscribir', message, 'error');
        console.error('Error en inscripción:', error);
      }
    });
  }

  private resetForm(): void {
    this.data = {
      firstName: '', lastName: '', identification: '', birthDate: '',
      nationality: 'Ecuatoriana', email: '', phone: '', province: '',
      city: '', canton: '', sector: '', street: '', secondaryStreet: '',
      reference: '', position: '', dominantFoot: '', heightCm: '',
      weightKg: '', currentClub: '', category: '', experienceYears: '', notes: ''
    };
    this.guardian = { name: '', relationship: '', phone: '', email: '', consent: false };
    this.removePhoto();
    this.galleryPreviews.forEach(item => URL.revokeObjectURL(item.url));
    this.gallery = [];
    this.galleryPreviews = [];
    this.videos = [];
  }

  ngOnDestroy(): void {
    this.clearPhotoPreview();
    this.galleryPreviews.forEach(item => URL.revokeObjectURL(item.url));
  }
}
