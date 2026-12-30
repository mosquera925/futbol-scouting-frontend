import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { API_BASE_URL } from '../core/api.config';

interface School {
  _id: string;
  name: string;
  professor: string;
  email: string;
  whatsapp: string;
  province?: string;
  canton?: string;
  city?: string;
  address?: string;
  active?: boolean;
}

@Component({
  selector: 'app-trials',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="container-fluid py-3 trials-admin">
      <div class="mb-4">
        <span class="text-uppercase small fw-bold text-success">CAPTACIÓN DE TALENTOS</span>
        <h2 class="fw-bold mb-1">Crear convocatoria</h2>
        <p class="text-muted mb-0">Registra la prueba deportiva y selecciona las escuelas del cantón correspondiente.</p>
      </div>

      <div *ngIf="message" class="alert" [class.alert-success]="success" [class.alert-danger]="!success">{{ message }}</div>

      <form class="card shadow-sm mb-4" (ngSubmit)="save()" #trialForm="ngForm">
        <div class="card-body">
          <h5 class="fw-bold mb-3">Información de la convocatoria</h5>
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label">Nombre de la convocatoria *</label>
              <input class="form-control" name="name" [(ngModel)]="form.name" required maxlength="150" placeholder="Ej. Pruebas de captación Sub-17">
            </div>
            <div class="col-md-3">
              <label class="form-label">Fecha *</label>
              <input type="date" class="form-control" name="date" [(ngModel)]="form.date" required>
            </div>
            <div class="col-md-3">
              <label class="form-label">Hora *</label>
              <input type="time" class="form-control" name="time" [(ngModel)]="form.time" required>
            </div>
            <div class="col-md-4">
              <label class="form-label">Provincia *</label>
              <input class="form-control" name="province" [(ngModel)]="form.province" (ngModelChange)="onProvinceChange()" required placeholder="Ej. Pichincha">
            </div>
            <div class="col-md-4">
              <label class="form-label">Cantón *</label>
              <input class="form-control" name="canton" [(ngModel)]="form.canton" (ngModelChange)="filterSchools()" required placeholder="Ej. Quito">
            </div>
            <div class="col-md-4">
              <label class="form-label">Sede / dirección de la prueba *</label>
              <input class="form-control" name="venue" [(ngModel)]="form.venue" required placeholder="Dirección o complejo deportivo">
            </div>
            <div class="col-md-4">
              <label class="form-label">Categoría / edad</label>
              <input class="form-control" name="category" [(ngModel)]="form.category" placeholder="Ej. Sub-15, Sub-17">
            </div>
            <div class="col-md-4">
              <label class="form-label">Posiciones requeridas</label>
              <input class="form-control" name="positions" [(ngModel)]="form.positions" placeholder="Portero, defensa, volante…">
            </div>
            <div class="col-md-4">
              <label class="form-label">Cupos disponibles</label>
              <input type="number" min="1" class="form-control" name="quota" [(ngModel)]="form.quota">
            </div>
            <div class="col-12">
              <label class="form-label">Requisitos / observaciones</label>
              <textarea class="form-control" rows="3" name="requirements" [(ngModel)]="form.requirements" placeholder="Documentos, indumentaria y requisitos para participar"></textarea>
            </div>
          </div>
        </div>

        <div class="card-body border-top">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h5 class="fw-bold mb-1">Escuelas del cantón</h5>
              <p class="text-muted small mb-0">Las escuelas se consultan desde la base de datos. Selecciona a quién enviar la convocatoria.</p>
            </div>
            <button type="button" class="btn btn-outline-secondary btn-sm" (click)="loadSchools()" [disabled]="loadingSchools">{{ loadingSchools ? 'Consultando…' : 'Actualizar escuelas' }}</button>
          </div>

          <div class="row g-2 mb-3">
            <div class="col-md-6">
              <input class="form-control" [(ngModel)]="schoolSearch" [ngModelOptions]="{standalone:true}" placeholder="Buscar por escuela o representante">
            </div>
            <div class="col-md-6 d-flex align-items-center justify-content-md-end gap-2">
              <span class="small text-muted">{{ filteredSchools.length }} escuela(s) encontradas</span>
              <button type="button" class="btn btn-sm btn-outline-success" (click)="selectAll()" [disabled]="!filteredSchools.length">Seleccionar todas</button>
              <button type="button" class="btn btn-sm btn-outline-secondary" (click)="selectedSchoolIds=[]">Limpiar</button>
            </div>
          </div>

          <div *ngIf="loadingSchools" class="text-muted py-3">Cargando escuelas registradas…</div>
          <div *ngIf="!loadingSchools && !schools.length" class="alert alert-warning mb-0">No existen escuelas registradas en la base de datos.</div>
          <div *ngIf="!loadingSchools && schools.length && !filteredSchools.length" class="alert alert-info mb-0">
            No se encontraron escuelas para el cantón y provincia indicados. Verifica que esos datos estén registrados correctamente en el módulo Escuelas.
          </div>

          <div class="table-responsive" *ngIf="filteredSchools.length">
            <table class="table table-hover align-middle">
              <thead class="table-light"><tr><th style="width:55px">Elegir</th><th>Nombre de la escuela</th><th>Representante / profesor</th><th>Contacto</th><th>Ubicación</th></tr></thead>
              <tbody>
                <tr *ngFor="let school of filteredSchools">
                  <td><input class="form-check-input" type="checkbox" [checked]="isSelected(school._id)" (change)="toggleSchool(school._id, $any($event.target).checked)" [attr.aria-label]="'Seleccionar '+school.name"></td>
                  <td class="fw-semibold">{{ school.name }}</td>
                  <td>{{ school.professor }}</td>
                  <td><div>{{ school.email }}</div><div>{{ school.whatsapp }}</div></td>
                  <td>{{ school.canton || school.city || '—' }}<span *ngIf="school.province">, {{ school.province }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="small text-success fw-semibold mt-2">{{ selectedSchoolIds.length }} escuela(s) seleccionada(s)</div>
        </div>

        <div class="card-footer bg-white d-flex flex-wrap justify-content-end gap-2">
          <button type="button" class="btn btn-outline-secondary" (click)="resetForm()">Limpiar</button>
          <button type="submit" class="btn btn-success" [disabled]="saving || trialForm.invalid">
            {{ saving ? 'Guardando…' : 'Guardar convocatoria' }}
          </button>
        </div>
      </form>
    </section>
  `,
  styles: [`
    .trials-admin { color: #17231e; }
    .trials-admin .card { border: 1px solid #e6ece8; border-radius: 14px; }
    .trials-admin .form-label { font-weight: 600; }
    .trials-admin .form-control:focus { border-color: #198754; box-shadow: 0 0 0 .2rem rgba(25,135,84,.12); }
    .trials-admin .btn { border-radius: 8px; }
    .trials-admin .table { min-width: 760px; }
  `]
})
export class TrialsComponent implements OnInit {
  private http = inject(HttpClient);

  schools: School[] = [];
  filteredSchools: School[] = [];
  selectedSchoolIds: string[] = [];
  loadingSchools = false;
  saving = false;
  success = false;
  message = '';
  schoolSearch = '';

  form: any = this.emptyForm();

  ngOnInit(): void {
    this.loadSchools();
  }

  private emptyForm() {
    return {
      name: '', date: '', time: '', province: '', canton: '', venue: '',
      category: '', positions: '', quota: null, requirements: ''
    };
  }

  loadSchools(): void {
    this.loadingSchools = true;
    this.http.get<any>(`${API_BASE_URL}/schools`).subscribe({
      next: response => {
        const rows = Array.isArray(response)
          ? response
          : (response?.schools ?? response?.data?.schools ?? response?.data ?? response?.results ?? []);
        this.schools = Array.isArray(rows) ? rows.filter((s: School) => s && s._id && s.active !== false) : [];
        this.filterSchools();
        this.loadingSchools = false;
      },
      error: error => {
        this.loadingSchools = false;
        this.success = false;
        this.message = error?.error?.message || 'No se pudieron consultar las escuelas. Verifica la conexión con el servidor.';
      }
    });
  }

  onProvinceChange(): void {
    this.form.canton = '';
    this.selectedSchoolIds = [];
    this.filterSchools();
  }

  filterSchools(): void {
    const province = this.normalize(this.form.province);
    const canton = this.normalize(this.form.canton);
    const query = this.normalize(this.schoolSearch);

    this.filteredSchools = this.schools.filter(school => {
      const schoolProvince = this.normalize(school.province);
      const schoolCanton = this.normalize(school.canton || school.city);
      const sameProvince = !province || schoolProvince === province;
      const sameCanton = !canton || schoolCanton === canton;
      const matchesSearch = !query || [school.name, school.professor, school.email, school.whatsapp]
        .some(value => this.normalize(value).includes(query));
      return sameProvince && sameCanton && matchesSearch;
    });

    const visibleIds = new Set(this.filteredSchools.map(s => s._id));
    this.selectedSchoolIds = this.selectedSchoolIds.filter(id => visibleIds.has(id));
  }

  private normalize(value: unknown): string {
    return String(value ?? '').trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  isSelected(id: string): boolean {
    return this.selectedSchoolIds.includes(id);
  }

  toggleSchool(id: string, checked: boolean): void {
    this.selectedSchoolIds = checked
      ? [...new Set([...this.selectedSchoolIds, id])]
      : this.selectedSchoolIds.filter(item => item !== id);
  }

  selectAll(): void {
    this.selectedSchoolIds = [...new Set([...this.selectedSchoolIds, ...this.filteredSchools.map(s => s._id)])];
  }

  save(): void {
    if (this.saving) return;
    this.message = '';
    this.success = false;
    this.saving = true;

    const payload = {
      ...this.form,
      schoolIds: this.selectedSchoolIds
    };

    // Este componente espera que el backend tenga POST /trials y acepte schoolIds.
    this.http.post<any>(`${API_BASE_URL}/trials`, payload).subscribe({
      next: response => {
        this.message = response?.message || 'Convocatoria guardada correctamente.';
        this.success = true;
        this.saving = false;
        this.resetForm();
      },
      error: error => {
        this.message = error?.error?.message || 'No se pudo guardar la convocatoria. Comprueba que exista la ruta POST /trials en el backend.';
        this.success = false;
        this.saving = false;
      }
    });
  }

  resetForm(): void {
    this.form = this.emptyForm();
    this.selectedSchoolIds = [];
    this.schoolSearch = '';
    this.filterSchools();
  }
}
