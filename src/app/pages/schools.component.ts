import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { API_BASE_URL } from '../core/api.config';

@Component({
  selector: 'app-schools', standalone: true, imports: [CommonModule, FormsModule],
  template: `
  <section class="container-fluid py-3 school-admin">
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
      <div><span class="text-uppercase small fw-bold text-success">RED DE FORMACIÓN</span><h2 class="fw-bold mb-1">Escuelas de fútbol</h2><p class="text-muted mb-0">Registro, contacto y administración de academias asociadas.</p></div>
      <button class="btn btn-success" type="button" (click)="toggleForm()">{{showForm ? 'Cerrar formulario' : '+ Registrar escuela'}}</button>
    </div>
    <div *ngIf="message" class="alert" [class.alert-success]="success" [class.alert-danger]="!success">{{message}}</div>
    <form *ngIf="showForm" class="card card-body shadow-sm mb-4" (ngSubmit)="save()" #schoolForm="ngForm">
      <h5 class="fw-bold">{{editingId ? 'Editar escuela' : 'Datos de la escuela'}}</h5>
      <p class="text-muted small">Completa la información general, ubicación por dirección y datos deportivos de la escuela.</p>
      <div class="row g-3">
        <div class="col-md-6"><label class="form-label">Nombre de la escuela *</label><input class="form-control" name="name" [(ngModel)]="form.name" required></div>
        <div class="col-md-6"><label class="form-label">Director / profesor responsable *</label><input class="form-control" name="professor" [(ngModel)]="form.professor" required></div>
        <div class="col-md-6"><label class="form-label">Correo electrónico *</label><input type="email" class="form-control" name="email" [(ngModel)]="form.email" required></div>
        <div class="col-md-6"><label class="form-label">WhatsApp / teléfono *</label><input class="form-control" name="whatsapp" [(ngModel)]="form.whatsapp" placeholder="Ej. +593 99 123 4567" required></div>
        <div class="col-md-4"><label class="form-label">Provincia</label><input class="form-control" name="province" [(ngModel)]="form.province"></div>
        <div class="col-md-4"><label class="form-label">Ciudad</label><input class="form-control" name="city" [(ngModel)]="form.city"></div>
        <div class="col-md-4"><label class="form-label">Cantón</label><input class="form-control" name="canton" [(ngModel)]="form.canton"></div>
        <div class="col-12"><label class="form-label">Dirección *</label><input class="form-control" name="address" [(ngModel)]="form.address" required></div>
        <div class="col-md-4"><label class="form-label">Categorías / edades</label><input class="form-control" name="categoriesText" [(ngModel)]="categoriesText" placeholder="Sub-10, Sub-12, Sub-15"></div>
        <div class="col-md-4"><label class="form-label">Año de fundación</label><input type="number" min="1900" [max]="currentYear" class="form-control" name="foundedYear" [(ngModel)]="form.foundedYear" placeholder="Ej. 2010"></div>
        <div class="col-md-6"><label class="form-label">Días de entrenamiento</label><input class="form-control" name="trainingDays" [(ngModel)]="form.trainingDays" placeholder="Lunes, miércoles y viernes"></div>
        <div class="col-md-6"><label class="form-label">Horario de entrenamiento</label><input class="form-control" name="trainingHours" [(ngModel)]="form.trainingHours" placeholder="15:00 a 17:00"></div>
        <div class="col-md-6"><label class="form-label">Instalaciones y servicios</label><input class="form-control" name="facilities" [(ngModel)]="form.facilities" placeholder="Cancha, gimnasio, fisioterapia"></div>
        <div class="col-md-6"><label class="form-label">Sitio web</label><input type="url" class="form-control" name="website" [(ngModel)]="form.website" placeholder="https://..."></div>
        <div class="col-md-6"><label class="form-label">Instagram</label><input class="form-control" name="instagram" [(ngModel)]="form.instagram" placeholder="@escuela"></div>
        <div class="col-md-6"><label class="form-label">Facebook</label><input class="form-control" name="facebook" [(ngModel)]="form.facebook" placeholder="Enlace o nombre de página"></div>
        <div class="col-12"><label class="form-label">Descripción / metodología</label><textarea class="form-control" rows="3" name="description" [(ngModel)]="form.description" placeholder="Trayectoria, metodología, logros y objetivos..."></textarea></div>
        <div class="col-12 form-check ms-2"><input type="checkbox" class="form-check-input" id="schoolActive" name="active" [(ngModel)]="form.active"><label for="schoolActive" class="form-check-label">Escuela activa</label></div>
        <div class="col-12 d-flex gap-2"><button class="btn btn-success" type="submit" [disabled]="saving || schoolForm.invalid">{{saving ? 'Guardando…' : (editingId ? 'Guardar cambios' : 'Registrar escuela')}}</button><button class="btn btn-outline-secondary" type="button" (click)="cancelEdit()">Cancelar</button></div>
      </div>
    </form>
    <div class="card shadow-sm"><div class="card-body">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2"><div><h5 class="mb-0">Escuelas registradas</h5><small class="text-muted">{{filteredSchools.length}} de {{schools.length}} registro(s)</small></div><div class="d-flex gap-2"><input class="form-control form-control-sm" style="min-width:220px" name="schoolSearch" [(ngModel)]="searchTerm" placeholder="Buscar escuela, ciudad o responsable"><button class="btn btn-sm btn-outline-secondary" type="button" (click)="load(true)" [disabled]="loading">Actualizar</button></div></div>
      <div *ngIf="loading" class="text-muted py-3">Cargando escuelas…</div><div *ngIf="!loading && !schools.length" class="text-muted py-3">No hay escuelas registradas.</div>
      <div class="text-muted py-3" *ngIf="!loading && schools.length && !filteredSchools.length">No hay resultados para la búsqueda.</div><div class="table-responsive" *ngIf="filteredSchools.length"><table class="table table-hover align-middle"><thead><tr><th>Escuela</th><th>Responsable</th><th>Contacto</th><th>Datos deportivos</th><th>Ubicación</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>
        <tr *ngFor="let s of filteredSchools"><td class="fw-semibold">{{s.name}}<div class="small text-muted" *ngIf="s.foundedYear">Desde {{s.foundedYear}}</div></td><td>{{s.professor}}</td><td><div>{{s.email}}</div><div>{{s.whatsapp}}</div><div class="d-flex flex-wrap gap-1 mt-2"><a class="btn btn-sm btn-outline-primary" [href]="emailLink(s)" title="Enviar correo"><i class="bi bi-envelope"></i> Correo</a><a class="btn btn-sm btn-success" [href]="whatsappLink(s)" target="_blank" rel="noopener" title="Abrir WhatsApp"><i class="bi bi-whatsapp"></i> WhatsApp</a></div></td><td><div>{{categoriesLabel(s)}}</div><small class="text-muted" *ngIf="s.trainingDays">{{s.trainingDays}}</small><small class="text-muted d-block" *ngIf="s.trainingHours">{{s.trainingHours}}</small></td><td>{{s.city || s.canton || ''}}<span *ngIf="s.province">, {{s.province}}</span><br><small>{{s.address}}</small><a *ngIf="s.website" class="d-block small" [href]="safeWebsite(s.website)" target="_blank" rel="noopener">Sitio web</a></td><td><span class="badge" [class.bg-success]="s.active !== false" [class.bg-secondary]="s.active === false">{{s.active === false ? 'Inactiva' : 'Activa'}}</span></td><td><div class="d-flex gap-1"><button class="btn btn-sm btn-outline-primary" type="button" (click)="edit(s)"><i class="bi bi-pencil"></i> Editar</button><button class="btn btn-sm btn-outline-danger" type="button" (click)="remove(s)"><i class="bi bi-trash"></i></button></div></td></tr>
      </tbody></table></div>
    </div></div>
  </section>`,
  styles: [`.school-admin{color:#17231e}.school-admin .card{border:1px solid #e6ece8;border-radius:14px}.school-admin .table{min-width:1050px}.school-admin .form-label{font-weight:600}.school-admin .form-control:focus{border-color:#198754;box-shadow:0 0 0 .2rem rgba(25,135,84,.12)}.school-admin .btn{border-radius:8px}.school-admin .alert{border-radius:10px}`]
})
export class SchoolsComponent implements OnInit {
  private http = inject(HttpClient);
  schools: any[] = []; loading = true; saving = false; showForm = false; message = ''; success = false; searchTerm = '';
  get filteredSchools() { const q=this.searchTerm.trim().toLowerCase(); return !q ? this.schools : this.schools.filter(s => [s.name,s.professor,s.email,s.whatsapp,s.city,s.canton,s.province,s.address].some(v => String(v||'').toLowerCase().includes(q))); }
  editingId: string | null = null; categoriesText = '';
  currentYear = new Date().getFullYear();
  private emptyForm() { return {name:'', professor:'', email:'', whatsapp:'', province:'', city:'', canton:'', address:'', description:'', categories:[], foundedYear:null, trainingDays:'', trainingHours:'', facilities:'', website:'', instagram:'', facebook:'', active:true}; }
  form: any = this.emptyForm();
  ngOnInit() { this.load(); }
  load(keepMessage = false) { this.loading=true; if(!keepMessage)this.message=''; this.http.get<any>(`${API_BASE_URL}/schools`).subscribe({next:r=>{const d:any=r;const rows=Array.isArray(d)?d:(d?.schools??d?.data?.schools??d?.data??d?.results??[]);this.schools=Array.isArray(rows)?rows:[];this.loading=false;},error:e=>{this.loading=false;this.message=e.error?.message||'No se pudieron cargar las escuelas. Verifica el backend y la conexión.';this.success=false;}}); }
  toggleForm() { if(this.showForm) this.cancelEdit(); else { this.resetForm(); this.showForm=true; } }
  resetForm() { this.form=this.emptyForm(); this.categoriesText=''; this.editingId=null; }
  cancelEdit() { this.resetForm(); this.showForm=false; this.saving=false; }
  edit(s:any) { this.editingId=s._id; this.form={...this.emptyForm(),...s, categories:Array.isArray(s.categories)?s.categories:[]}; this.categoriesText=(this.form.categories||[]).join(', '); this.showForm=true; this.message=''; window.scrollTo({top:0,behavior:'smooth'}); }
  save() { if(this.saving)return; this.saving=true; this.message=''; const payload={...this.form,categories:this.categoriesText.split(',').map((x:string)=>x.trim()).filter(Boolean)}; const request=this.editingId ? this.http.put<any>(`${API_BASE_URL}/schools/${this.editingId}`,payload) : this.http.post<any>(`${API_BASE_URL}/schools`,payload); request.subscribe({next:r=>{this.message=r.message||(this.editingId?'Escuela actualizada.':'Escuela registrada.');this.success=true;this.saving=false;this.cancelEdit();this.load(true);},error:e=>{this.message=e.error?.message||'No se pudo guardar la escuela.';this.success=false;this.saving=false;}}); }
  remove(s:any) { if(!confirm(`¿Eliminar la escuela "${s.name}"? Esta acción no se puede deshacer.`))return; this.http.delete<any>(`${API_BASE_URL}/schools/${s._id}`).subscribe({next:r=>{this.message=r.message||'Escuela eliminada.';this.success=true;this.load(true);},error:e=>{this.message=e.error?.message||'No se pudo eliminar la escuela.';this.success=false;}}); }
  emailLink(s:any) { return `mailto:${encodeURIComponent(s.email||'')}?subject=${encodeURIComponent('Contacto desde Fútbol Scout')}`; }
  whatsappLink(s:any) { let number=String(s.whatsapp||'').replace(/\D/g,''); if(number.startsWith('0'))number='593'+number.slice(1); else if(!number.startsWith('593') && number.length===9)number='593'+number; return `https://wa.me/${number}?text=${encodeURIComponent(`Hola ${s.professor||''}, le contactamos desde Fútbol Scout por la escuela ${s.name||''}.`)}`; }
  safeWebsite(url:string) { if(!url)return ''; return /^https?:\/\//i.test(url)?url:`https://${url}`; }
  categoriesLabel(s:any) { return Array.isArray(s.categories)&&s.categories.length?s.categories.join(', '):'Sin categorías'; }
}
