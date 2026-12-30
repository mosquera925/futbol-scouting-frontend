import { CommonModule, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { API_BASE_URL } from '../core/api.config';

interface SchoolInfo {
  _id?: string;
  id?: string;
  name?: string;
  professor?: string;
  email?: string;
  whatsapp?: string;
  province?: string;
  canton?: string;
  city?: string;
}

interface SchoolInvitation {
  _id?: string;
  id?: string;
  schoolId?: string | SchoolInfo;
  school?: SchoolInfo;
  schoolName?: string;
  professor?: string;
  email?: string;
  whatsapp?: string;
  status?: string;
  invitationStatus?: string;
  sentAt?: string;
  response?: string;
  observations?: string;
  createdAt?: string;
  convocationId?: string;
  convocation?: any;
  convocationTitle?: string;
  eventDate?: string;
  canton?: string;
  city?: string;
  province?: string;
}

interface Convocation {
  _id?: string;
  id?: string;
  title?: string;
  name?: string;
  eventDate?: string;
  date?: string;
  startTime?: string;
  canton?: string;
  city?: string;
  province?: string;
  schools?: any[];
  schoolInvitations?: any[];
  invitations?: any[];
  invitedSchools?: any[];
  schoolIds?: any[];
}

@Component({
  selector: 'app-school-convocations',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  template: `
    <section class="container-fluid py-3 school-convocations">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <span class="small text-uppercase fw-bold text-success">GESTIÓN DE CAPTACIÓN</span>
          <h2 class="fw-bold mb-1">Convocatorias a escuelas</h2>
          <p class="text-muted mb-0">Aquí aparecen únicamente las escuelas relacionadas con una convocatoria.</p>
        </div>
        <button type="button" class="btn btn-outline-secondary" (click)="load()" [disabled]="loading">
          {{ loading ? 'Actualizando…' : 'Actualizar' }}
        </button>
      </div>

      <div *ngIf="message" class="alert"
        [class.alert-success]="success"
        [class.alert-warning]="!success">
        {{ message }}
      </div>

      <div class="row g-3 mb-3">
        <div class="col-sm-6 col-lg-4">
          <div class="summary-card">
            <span>Escuelas convocadas</span>
            <strong>{{ invitations.length }}</strong>
          </div>
        </div>
        <div class="col-sm-6 col-lg-4">
          <div class="summary-card">
            <span>Convocatorias relacionadas</span>
            <strong>{{ convocationCount }}</strong>
          </div>
        </div>
      </div>

      <div class="card shadow-sm">
        <div class="card-body">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h5 class="fw-bold mb-1">Escuelas invitadas</h5>
              <small class="text-muted">No se muestran escuelas que no tengan una invitación registrada.</small>
            </div>
            <input class="form-control search-input"
              type="search"
              placeholder="Buscar escuela, representante o cantón"
              [(ngModel)]="searchTerm"
              (ngModelChange)="applySearch()">
          </div>

          <div *ngIf="loading" class="text-center text-muted py-5">
            <div class="spinner-border spinner-border-sm text-success me-2"></div>
            Consultando escuelas convocadas…
          </div>

          <div *ngIf="!loading && !filteredInvitations.length" class="empty-state">
            <div class="fs-2 mb-2">📋</div>
            <h6 class="fw-bold">No hay escuelas convocadas</h6>
            <p class="text-muted mb-0">
              Cuando una escuela sea asociada a una convocatoria, aparecerá aquí con los datos de su representante.
            </p>
          </div>

          <div class="table-responsive" *ngIf="!loading && filteredInvitations.length">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>Convocatoria</th>
                  <th>Escuela</th>
                  <th>Representante</th>
                  <th>Contacto</th>
                  <th>Ubicación</th>
                  <th>Fecha de invitación</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let item of filteredInvitations; trackBy: trackInvitation">
                  <td>
                    <div class="fw-semibold">{{ item.convocationTitle || 'Convocatoria' }}</div>
                    <small class="text-muted">{{ item.eventDate ? (item.eventDate | date:'dd/MM/yyyy') : 'Fecha no registrada' }}</small>
                  </td>
                  <td class="fw-semibold">{{ item.schoolName || 'Escuela sin nombre' }}</td>
                  <td>{{ item.professor || 'No registrado' }}</td>
                  <td>
                    <div>{{ item.email || 'Sin correo' }}</div>
                    <div>{{ item.whatsapp || 'Sin WhatsApp' }}</div>
                  </td>
                  <td>
                    {{ item.canton || item.city || '—' }}
                    <small class="d-block text-muted" *ngIf="item.province">{{ item.province }}</small>
                  </td>
                  <td>{{ item.sentAt ? (item.sentAt | date:'dd/MM/yyyy HH:mm') : 'No registrada' }}</td>
                  <td>
                    <span class="badge rounded-pill"
                      [class.bg-success]="statusKey(item.status) === 'aceptada' || statusKey(item.status) === 'accepted'"
                      [class.bg-danger]="statusKey(item.status) === 'rechazada' || statusKey(item.status) === 'rejected'"
                      [class.bg-secondary]="!['aceptada','accepted','rechazada','rejected'].includes(statusKey(item.status))">
                      {{ statusLabel(item.status) }}
                    </span>
                    <small class="d-block text-muted mt-1" *ngIf="item.response">{{ item.response }}</small>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .school-convocations { color: #17231e; }
    .school-convocations .card { border: 1px solid #e6ece8; border-radius: 14px; }
    .summary-card { background: #fff; border: 1px solid #e6ece8; border-radius: 12px; padding: 16px 18px; }
    .summary-card span { display: block; color: #6c757d; font-size: .88rem; }
    .summary-card strong { display: block; font-size: 1.7rem; color: #198754; }
    .search-input { max-width: 320px; }
    .empty-state { text-align: center; padding: 42px 16px; background: #f8faf9; border-radius: 10px; }
    .table { min-width: 980px; }
  `]
})
export class SchoolConvocationsComponent implements OnInit {
  private readonly http = inject(HttpClient);

  invitations: SchoolInvitation[] = [];
  filteredInvitations: SchoolInvitation[] = [];
  loading = false;
  message = '';
  success = false;
  searchTerm = '';
  convocationCount = 0;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.message = '';

    // Endpoint esperado para la relación convocatoria-escuela.
    this.http.get<any>(`${API_BASE_URL}/trials/convocation-schools`).subscribe({
      next: response => {
        const rows = this.extractArray(response, [
          'invitations', 'convocationSchools', 'schoolInvitations', 'data'
        ]);
        if (rows) {
          this.setInvitations(rows);
          this.loading = false;
        } else {
          this.loadFromConvocations();
        }
      },
      error: () => this.loadFromConvocations()
    });
  }

  private loadFromConvocations(): void {
    this.http.get<any>(`${API_BASE_URL}/convocations`).subscribe({
      next: response => {
        const convocations = this.extractArray(response, ['convocations', 'data', 'results']) || [];
        this.http.get<any>(`${API_BASE_URL}/schools`).subscribe({
          next: schoolResponse => {
            const schools = this.extractArray(schoolResponse, ['schools', 'data', 'results']) || [];
            const rows = this.flattenConvocations(convocations, schools);
            this.setInvitations(rows);
            this.loading = false;

            if (!rows.length) {
              this.message = 'No se encontraron relaciones de escuelas convocadas. El backend debe guardar la relación entre convocatoriaId y schoolId para que aparezcan aquí.';
              this.success = false;
            }
          },
          error: error => {
            this.loading = false;
            this.message = error?.error?.message || 'No se pudieron consultar los datos de las escuelas.';
            this.success = false;
          }
        });
      },
      error: error => {
        this.loading = false;
        this.message = error?.error?.message || 'No se pudieron cargar las convocatorias.';
        this.success = false;
      }
    });
  }

  private extractArray(response: any, keys: string[]): any[] | null {
    if (Array.isArray(response)) return response;
    for (const key of keys) {
      if (Array.isArray(response?.[key])) return response[key];
      if (Array.isArray(response?.data?.[key])) return response.data[key];
    }
    return null;
  }

  private flattenConvocations(convocations: Convocation[], schools: SchoolInfo[]): SchoolInvitation[] {
    const schoolMap = new Map<string, SchoolInfo>();
    for (const school of schools) {
      const id = String(school?._id || school?.id || '');
      if (id) schoolMap.set(id, school);
    }

    const result: SchoolInvitation[] = [];
    for (const convocation of convocations) {
      const relations =
        convocation.schoolInvitations ||
        convocation.invitations ||
        convocation.invitedSchools ||
        convocation.schools ||
        convocation.schoolIds ||
        [];

      if (!Array.isArray(relations)) continue;

      for (const relation of relations) {
        const relationObject = typeof relation === 'string' ? { schoolId: relation } : relation;
        const rawSchool = relationObject?.school || relationObject?.schoolId;
        const schoolId = typeof rawSchool === 'string'
          ? rawSchool
          : String(rawSchool?._id || rawSchool?.id || relationObject?._id || '');

        const school = (rawSchool && typeof rawSchool === 'object'
          ? rawSchool
          : schoolMap.get(schoolId)) as SchoolInfo | undefined;

        // Una relación sin escuela identificable no debe generar una fila falsa.
        if (!school && !relationObject?.schoolName) continue;

        result.push({
          _id: String(relationObject?._id || relationObject?.id || `${convocation._id}-${schoolId}`),
          schoolId: schoolId || undefined,
          school,
          schoolName: relationObject?.schoolName || school?.name || '',
          professor: relationObject?.professor || school?.professor || '',
          email: relationObject?.email || school?.email || '',
          whatsapp: relationObject?.whatsapp || school?.whatsapp || '',
          province: school?.province || convocation.province || '',
          canton: school?.canton || convocation.canton || '',
          city: school?.city || convocation.city || '',
          status: relationObject?.status || relationObject?.invitationStatus || 'pendiente',
          sentAt: relationObject?.sentAt || relationObject?.createdAt,
          response: relationObject?.response || relationObject?.observations || '',
          convocationId: String(convocation._id || convocation.id || ''),
          convocation: convocation,
          convocationTitle: convocation.title || convocation.name || 'Convocatoria',
          eventDate: convocation.eventDate || convocation.date
        } as SchoolInvitation);
      }
    }

    return result;
  }

  private setInvitations(rows: any[]): void {
    this.invitations = rows.map((row, index) => {
      const school = row?.school || row?.schoolId;
      const convocation = row?.convocation || {};
      return {
        ...row,
        _id: String(row?._id || row?.id || `${row?.convocationId || 'conv'}-${index}`),
        schoolName: row?.schoolName || school?.name || row?.name || '',
        professor: row?.professor || school?.professor || row?.representative || '',
        email: row?.email || school?.email || '',
        whatsapp: row?.whatsapp || school?.whatsapp || '',
        canton: row?.canton || school?.canton || school?.city || '',
        city: row?.city || school?.city || '',
        province: row?.province || school?.province || '',
        status: row?.status || row?.invitationStatus || 'pendiente',
        sentAt: row?.sentAt || row?.createdAt,
        convocationTitle: row?.convocationTitle || convocation?.title || convocation?.name || row?.title || 'Convocatoria',
        eventDate: row?.eventDate || convocation?.eventDate || convocation?.date
      } as SchoolInvitation;
    }).filter(row => !!row.schoolName);

    this.convocationCount = new Set(
      this.invitations.map(row => row.convocationId || row.convocation?._id || row.convocationTitle)
    ).size;

    this.applySearch();
  }

  applySearch(): void {
    const query = this.normalize(this.searchTerm);
    this.filteredInvitations = this.invitations.filter(item =>
      !query || [
        item.schoolName, item.professor, item.email, item.whatsapp,
        item.canton, item.city, item.province, item.convocationTitle
      ].some(value => this.normalize(value).includes(query))
    );
  }

  statusKey(value: unknown): string {
    return this.normalize(value);
  }

  statusLabel(value: unknown): string {
    const status = this.statusKey(value);
    const labels: Record<string, string> = {
      pending: 'Pendiente',
      pendiente: 'Pendiente',
      sent: 'Enviada',
      enviada: 'Enviada',
      accepted: 'Aceptada',
      aceptada: 'Aceptada',
      rejected: 'Rechazada',
      rechazada: 'Rechazada'
    };
    return labels[status] || (String(value || '').trim() || 'Pendiente');
  }

  trackInvitation(index: number, item: SchoolInvitation): string {
    return String(item._id || item.id || index);
  }

  private normalize(value: unknown): string {
    return String(value ?? '')
      .trim()
      .toLocaleLowerCase('es')
      .normalize('NFD')
      .replace(/[\\u0300-\\u036f]/g, '');
  }
}
