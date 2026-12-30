
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIf, NgFor } from '@angular/common';
import Swal from 'sweetalert2';
import { PlayerService } from '../core/player.service';
import { Player } from '../core/models';
import { API_BASE_URL } from '../core/api.config';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf, NgFor],
  template: `
  <div class="page-heading">
    <div>
      <span class="eyebrow text-green">{{editingId ? 'ACTUALIZACIÓN DE PERFIL' : 'NUEVA CAPTACIÓN'}}</span>
      <h1>{{editingId ? 'Editar jugador' : 'Registrar talento'}}</h1>
      <p class="muted">{{editingId ? 'Actualiza los datos del expediente deportivo.' : 'Incorpora un jugador a la base de scouting.'}}</p>
    </div>
    <a routerLink="/jugadores" class="btn-outline">
      <i class="bi bi-arrow-left"></i> Volver
    </a>
  </div>

  <form class="panel form-panel" (ngSubmit)="save()" #f="ngForm">

    <!-- 01 INFORMACIÓN PERSONAL -->
    <div class="form-section-title">
      <span>01</span>
      <div>
        <h3>Información personal</h3>
        <p>Datos de identificación y contacto.</p>
      </div>
    </div>

    <div class="form-grid">

      <div class="field full">
        <label>Fotografía principal del jugador</label>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          (change)="onFile($event)"
          class="form-control">
        <small>JPG, PNG o WEBP. Máximo 3 MB.</small>

        <div *ngIf="photoPreview" class="mt-3">
          <img
            [src]="photoPreview"
            alt="Fotografía del jugador"
            style="width:150px;height:150px;object-fit:cover;border-radius:12px;">
        </div>
      </div>

      <div class="field">
        <label>Nombres *</label>
        <input class="form-control" name="firstName"
          [(ngModel)]="data.firstName" required>
      </div>

      <div class="field">
        <label>Apellidos *</label>
        <input class="form-control" name="lastName"
          [(ngModel)]="data.lastName" required>
      </div>

      <div class="field">
        <label>Identificación</label>
        <input class="form-control" name="identification"
          [(ngModel)]="data.identification">
      </div>

      <div class="field">
        <label>Fecha de nacimiento *</label>
        <input type="date" class="form-control" name="birthDate"
          [(ngModel)]="data.birthDate" required>
      </div>

      <div class="field">
        <label>Correo electrónico</label>
        <input type="email" class="form-control" name="email"
          [(ngModel)]="data.email">
      </div>

      <div class="field">
        <label>Teléfono</label>
        <input class="form-control" name="phone"
          [(ngModel)]="data.phone">
      </div>

      <div class="field">
        <label>Provincia</label>
        <input class="form-control" name="province"
          [(ngModel)]="data.province">
      </div>

      <div class="field">
        <label>Ciudad</label>
        <input class="form-control" name="city"
          [(ngModel)]="data.city">
      </div>
    </div>

    <!-- 02 DIRECCIÓN -->
    <div class="form-section-title mt-4">
      <span>02</span>
      <div>
        <h3>Ubicación y dirección</h3>
        <p>Información para localizar al jugador.</p>
      </div>
    </div>

    <div class="form-grid">

      <div class="field">
        <label>Cantón</label>
        <input class="form-control" name="canton"
          [(ngModel)]="data.canton"
          placeholder="Ej. Babahoyo">
      </div>

      <div class="field">
        <label>Sector o barrio</label>
        <input class="form-control" name="sector"
          [(ngModel)]="data.sector"
          placeholder="Ej. Centro">
      </div>

      <div class="field">
        <label>Calle principal</label>
        <input class="form-control" name="street"
          [(ngModel)]="data.street"
          placeholder="Nombre de la calle">
      </div>

      <div class="field">
        <label>Calle secundaria</label>
        <input class="form-control" name="secondaryStreet"
          [(ngModel)]="data.secondaryStreet"
          placeholder="Nombre de la calle secundaria">
      </div>

      <div class="field full">
        <label>Referencia para llegar al domicilio</label>
        <textarea class="form-control" name="reference"
          [(ngModel)]="data.reference" rows="3"
          placeholder="Ej. Frente al parque, junto a la escuela..."></textarea>
      </div>
    </div>

    <!-- 03 INFORMACIÓN DEPORTIVA -->
    <div class="form-section-title mt-4">
      <span>03</span>
      <div>
        <h3>Información deportiva</h3>
        <p>Características y perfil futbolístico.</p>
      </div>
    </div>

    <div class="form-grid">

      <div class="field">
        <label>Posición *</label>
        <select class="form-select" name="position"
          [(ngModel)]="data.position" required>
          <option value="">Seleccionar</option>
          <option *ngFor="let p of positions" [value]="p">{{p}}</option>
        </select>
      </div>

      <div class="field">
        <label>Pie dominante</label>
        <select class="form-select" name="dominantFoot"
          [(ngModel)]="data.dominantFoot">
          <option>Derecho</option>
          <option>Izquierdo</option>
          <option>Ambos</option>
        </select>
      </div>

      <div class="field">
        <label>Estatura (cm)</label>
        <input type="number" class="form-control" name="heightCm"
          [(ngModel)]="data.heightCm">
      </div>

      <div class="field">
        <label>Peso (kg)</label>
        <input type="number" class="form-control" name="weightKg"
          [(ngModel)]="data.weightKg">
      </div>

      <div class="field">
        <label>Club actual</label>
        <input class="form-control" name="currentClub"
          [(ngModel)]="data.currentClub">
      </div>

      <div class="field">
        <label>Años de experiencia</label>
        <input type="number" class="form-control" name="experienceYears"
          [(ngModel)]="data.experienceYears">
      </div>
    </div>

    <!-- 04 GALERÍA Y VIDEOS -->
    <div class="form-section-title mt-4">
      <span>04</span>
      <div>
        <h3>Galería multimedia</h3>
        <p>Fotografías, entrenamientos y videos de partidos.</p>
      </div>
    </div>

    <div class="form-grid">

      <div class="field full">
        <label>Galería de fotografías</label>
        <input
          type="file"
          class="form-control"
          accept="image/jpeg,image/png,image/webp"
          multiple
          (change)="onGalleryFiles($event)">
        <small>Selecciona varias fotografías JPG, PNG o WEBP. Máximo 3 MB por archivo.</small>

        <div class="media-grid" *ngIf="galleryPreviews.length">
          <div class="media-item" *ngFor="let preview of galleryPreviews; let i = index">
            <img [src]="preview" alt="Fotografía de galería">
            <button type="button" class="btn-remove"
              (click)="removeGallery(i)">×</button>
          </div>
        </div>
      </div>

      <div class="field full">
        <label>Videos del jugador</label>
        <input
          type="file"
          class="form-control"
          accept="video/mp4,video/webm,video/quicktime"
          multiple
          (change)="onVideoFiles($event)">
        <small>MP4, WEBM o MOV. Máximo 100 MB por video.</small>

        <div class="video-list" *ngIf="videoFiles.length">
          <div class="video-item" *ngFor="let file of videoFiles; let i = index">
            <div>
              <i class="bi bi-camera-video"></i>
              <strong>{{file.name}}</strong>
              <small>{{formatSize(file.size)}}</small>
            </div>
            <button type="button" class="btn-remove"
              (click)="removeVideo(i)">Eliminar</button>
          </div>
        </div>
      </div>

    </div>

    <!-- 05 REPRESENTANTE -->
    <div class="form-section-title mt-4">
      <span>05</span>
      <div>
        <h3>Representante legal</h3>
        <p>Obligatorio para jugadores menores de 18 años.</p>
      </div>
    </div>

    <div class="form-grid">

      <div class="field">
        <label>Nombre del representante</label>
        <input class="form-control" name="guardianName"
          [(ngModel)]="guardian.name">
      </div>

      <div class="field">
        <label>Relación</label>
        <input class="form-control" name="guardianRelationship"
          [(ngModel)]="guardian.relationship"
          placeholder="Madre, padre, tutor...">
      </div>

      <div class="field">
        <label>Teléfono del representante</label>
        <input class="form-control" name="guardianPhone"
          [(ngModel)]="guardian.phone">
      </div>

      <div class="field">
        <label>Correo del representante</label>
        <input type="email" class="form-control" name="guardianEmail"
          [(ngModel)]="guardian.email">
      </div>

      <div class="field full">
        <label class="check-label">
          <input type="checkbox" name="guardianConsent"
            [(ngModel)]="guardian.consent">
          Autorización del representante recibida. Debe conservarse evidencia verificable.
        </label>
      </div>

    </div>

    <!-- BOTONES -->
    <div class="form-actions">
      <a routerLink="/jugadores" class="btn-outline">Cancelar</a>
      <button type="submit" class="btn-primary"
        [disabled]="f.invalid || loading">
        {{loading ? 'Guardando...' : (editingId ? 'Guardar cambios' : 'Guardar jugador')}}
        <i class="bi bi-check2"></i>
      </button>
    </div>

  </form>
  `
})
export class PlayerFormComponent implements OnDestroy, OnInit {

  private service = inject(PlayerService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  editingId: string | null = null;
  readonly apiOrigin = API_BASE_URL.replace(/\/api\/?$/, '');

  // Posiciones específicas para ubicar correctamente al jugador en la cancha.
  // Se conservan las posiciones genéricas para no romper registros antiguos.
  positions = [
    'Portero',
    'Defensa central',
    'Lateral izquierdo',
    'Lateral derecho',
    'Carrilero izquierdo',
    'Carrilero derecho',
    'Mediocentro defensivo',
    'Mediocentro',
    'Mediocentro ofensivo',
    'Interior izquierdo',
    'Interior derecho',
    'Volante izquierdo',
    'Volante derecho',
    'Extremo izquierdo',
    'Extremo derecho',
    'Delantero centro',
    'Segundo delantero',
    'Lateral',
    'Mediocampista',
    'Extremo',
    'Delantero',
    'Otro'
  ];

  data: any = {
    firstName: '',
    lastName: '',
    birthDate: '',
    position: '',
    dominantFoot: 'Derecho',
    registrationSource: 'scout',
    province: '',
    city: '',
    canton: '',
    sector: '',
    street: '',
    secondaryStreet: '',
    reference: ''
  };

  guardian: any = {
    name: '',
    relationship: '',
    phone: '',
    email: '',
    consent: false
  };

  photo: File | null = null;
  photoPreview: string | null = null;

  galleryFiles: File[] = [];
  galleryPreviews: string[] = [];

  videoFiles: File[] = [];

  loading = false;

  private readonly MAX_IMAGE_SIZE = 3 * 1024 * 1024;

  ngOnInit(): void {
    this.editingId = this.route.snapshot.paramMap.get('id');
    if (!this.editingId) return;
    this.loading = true;
    this.service.get(this.editingId).subscribe({
      next: (raw: any) => {
        const player: Player = raw?.player ?? raw?.data?.player ?? raw?.data ?? raw;
        if (!player || !player._id) { this.loading=false; Swal.fire('Error','La API no devolvió los datos del jugador.','error'); return; }
        this.data = { ...this.data, ...player, birthDate: player.birthDate ? new Date(player.birthDate).toISOString().slice(0,10) : '', guardian: undefined };
        this.guardian = { name: player.guardian?.name || '', relationship: player.guardian?.relationship || '', phone: player.guardian?.phone || '', email: player.guardian?.email || '', consent: !!player.guardian?.consent };
        if (player.photo) this.photoPreview = this.photoUrl(player.photo);
        this.loading = false;
      },
      error: () => { this.loading = false; Swal.fire('Error', 'No se pudo cargar el jugador para editar.', 'error').then(() => this.router.navigate(['/jugadores'])); }
    });
  }

  photoUrl(url: string): string { return /^https?:\/\//i.test(url) ? url : `${this.apiOrigin}/${url.replace(/^\/+/, '')}`; }
  private readonly MAX_VIDEO_SIZE = 100 * 1024 * 1024;

  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    if (!this.isValidImage(file)) {
      Swal.fire('Archivo no válido', 'Selecciona JPG, PNG o WEBP de máximo 3 MB.', 'warning');
      input.value = '';
      return;
    }

    this.clearPhotoPreview();

    this.photo = file;
    this.photoPreview = URL.createObjectURL(file);
  }

  onGalleryFiles(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);

    for (const file of files) {
      if (!this.isValidImage(file)) {
        Swal.fire('Imagen no válida', `${file.name} no es válida o supera los 3 MB.`, 'warning');
        continue;
      }

      if (this.galleryFiles.length >= 10) {
        Swal.fire('Límite alcanzado', 'Puedes seleccionar hasta 10 fotografías para la galería.', 'warning');
        break;
      }

      this.galleryFiles.push(file);
      this.galleryPreviews.push(URL.createObjectURL(file));
    }

    input.value = '';
  }

  onVideoFiles(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);

    for (const file of files) {
      if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) {
        Swal.fire('Video no válido', `${file.name}: utiliza MP4, WEBM o MOV.`, 'warning');
        continue;
      }

      if (file.size > this.MAX_VIDEO_SIZE) {
        Swal.fire('Video demasiado grande', `${file.name} supera los 100 MB.`, 'warning');
        continue;
      }

      if (this.videoFiles.length >= 5) {
        Swal.fire('Límite alcanzado', 'Puedes seleccionar hasta 5 videos.', 'warning');
        break;
      }

      this.videoFiles.push(file);
    }

    input.value = '';
  }

  removeGallery(index: number): void {
    URL.revokeObjectURL(this.galleryPreviews[index]);
    this.galleryFiles.splice(index, 1);
    this.galleryPreviews.splice(index, 1);
  }

  removeVideo(index: number): void {
    this.videoFiles.splice(index, 1);
  }

  private isValidImage(file: File): boolean {
    return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      && file.size <= this.MAX_IMAGE_SIZE;
  }

  formatSize(bytes: number): string {
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  private clearPhotoPreview(): void {
    if (this.photoPreview) {
      URL.revokeObjectURL(this.photoPreview);
      this.photoPreview = null;
    }
  }

  ngOnDestroy(): void {
    this.clearPhotoPreview();
    this.galleryPreviews.forEach(url => URL.revokeObjectURL(url));
  }

  save(): void {

    if (!this.data.birthDate) {
      Swal.fire('Fecha requerida', 'Ingresa la fecha de nacimiento.', 'warning');
      return;
    }

    const age = Math.floor(
      (Date.now() - new Date(this.data.birthDate).getTime()) / 31557600000
    );

    if (age < 0) {
      Swal.fire('Fecha incorrecta', 'La fecha de nacimiento no puede ser futura.', 'warning');
      return;
    }

    if (age < 18 && (!this.guardian.name?.trim() || !this.guardian.consent)) {
      Swal.fire(
        'Representante requerido',
        'Para menores de edad registra al representante y confirma que recibiste su autorización.',
        'warning'
      );
      return;
    }

    const form = new FormData();

    Object.entries(this.data).forEach(([key, value]) => {
      // Los archivos y campos internos no se envían como texto durante la edición.
      if (['photo', 'gallery', 'videos', '_id', '__v', 'createdAt', 'updatedAt', 'age', 'scout', 'trial', 'guardian'].includes(key)) return;
      if (value !== undefined && value !== null && value !== '' && typeof value !== 'object') {
        form.append(key, String(value));
      }
    });

    form.append('guardian', JSON.stringify(this.guardian));

    if (this.photo) {
      form.append('photo', this.photo);
    }

    this.galleryFiles.forEach(file => {
      form.append('gallery', file);
    });

    this.videoFiles.forEach(file => {
      form.append('videos', file);
    });

    this.loading = true;

    const request = this.editingId ? this.service.update(this.editingId, form) : this.service.create(form);
    request.subscribe({
      next: () => {
        this.loading = false;

        Swal.fire(
          this.editingId ? 'Cambios guardados' : 'Registro exitoso',
          this.editingId ? 'Los datos del jugador fueron actualizados.' : 'El jugador y sus archivos fueron enviados correctamente.',
          'success'
        ).then(() => this.router.navigate(this.editingId ? ['/jugadores', this.editingId] : ['/jugadores']));
      },
      error: err => {
        this.loading = false;

        Swal.fire(
          'No se pudo guardar',
          err.error?.message || 'Verifica la información y los archivos seleccionados.',
          'error'
        );
      }
    });
  }
}
