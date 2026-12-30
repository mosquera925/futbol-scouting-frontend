import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { PlayerService } from '../core/player.service';
import { Player } from '../core/models';
import { API_BASE_URL } from '../core/api.config';

@Component({
 standalone:true, imports:[FormsModule,NgFor,NgIf,RouterLink],
 template:`
 <div class="page-heading">
   <div><span class="eyebrow text-green">BASE DE DATOS</span><h1>Talentos futbolísticos</h1><p class="muted">Administra los perfiles captados en pruebas e inscripciones en línea.</p></div>
   <a routerLink="/jugadores/nuevo" class="btn-primary"><i class="bi bi-plus-lg"></i> Nuevo jugador</a>
 </div>
 <div class="panel">
   <div class="players-toolbar">
     <div class="search-box"><i class="bi bi-search"></i><input [(ngModel)]="query" (ngModelChange)="filter()" placeholder="Buscar nombre o identificación..."></div>
     <select [(ngModel)]="status" (ngModelChange)="filter()"><option value="">Todos los estados</option><option *ngFor="let s of statuses" [value]="s">{{s}}</option></select>
     <select [(ngModel)]="position" (ngModelChange)="filter()"><option value="">Todas las posiciones</option><option *ngFor="let p of positions" [value]="p">{{p}}</option></select>
     <select [(ngModel)]="source" (ngModelChange)="filter()"><option value="">Todos los orígenes</option><option value="online">Inscripción web</option><option value="scout">Ojeador</option><option value="trial">Prueba presencial</option></select>
     <button class="btn-outline" (click)="clearFilters()"><i class="bi bi-arrow-counterclockwise"></i> Limpiar</button>
   </div>
   <div *ngIf="loading" class="text-center py-4 text-muted"><span class="spinner-border spinner-border-sm text-success me-2"></span>Cargando jugadores desde el servidor...</div>
   <div *ngIf="loadError" class="alert alert-danger">{{loadError}} <button class="btn btn-sm btn-outline-danger ms-2" (click)="load()">Reintentar</button></div>
 <div class="list-summary"><span><strong>{{filtered.length}}</strong> talentos encontrados</span><span>Base general de captación</span></div>
   <div class="table-responsive">
    <table class="table align-middle">
     <thead><tr><th>JUGADOR</th><th>EDAD</th><th>POSICIÓN</th><th>UBICACIÓN</th><th>ORIGEN</th><th>ESTADO</th><th class="text-end">ACCIÓN</th></tr></thead>
     <tbody>
      <tr *ngFor="let p of filtered">
       <td><div class="player-cell"><div class="player-photo"><img *ngIf="p.photo" [src]="photoUrl(p.photo)" alt="Foto de jugador"><span *ngIf="!p.photo">{{p.firstName.charAt(0)}}{{p.lastName.charAt(0)}}</span></div><div><strong>{{p.firstName}} {{p.lastName}}</strong><small>{{p.identification || 'Sin identificación'}}</small></div></div></td>
       <td>{{p.age ?? calculateAge(p.birthDate)}} años</td><td>{{p.position}}</td><td>{{p.city || '—'}}{{p.province ? ', '+p.province : ''}}</td>
       <td><span class="source-label" [attr.data-source]="p.registrationSource">{{sourceLabel(p.registrationSource)}}</span></td>
       <td><span class="status-pill" [attr.data-status]="p.status">{{p.status}}</span></td>
       <td class="text-end"><a class="icon-btn" [routerLink]="['/jugadores',p._id]" title="Ver expediente"><i class="bi bi-eye"></i></a></td>
      </tr>
      <tr *ngIf="!filtered.length"><td colspan="7" class="empty"><i class="bi bi-person-exclamation"></i><br>No se encontraron jugadores con esos filtros.</td></tr>
     </tbody>
    </table>
   </div>
   <div class="table-foot">Mostrando {{filtered.length}} de {{players.length}} registros</div>
 </div>`
})
export class PlayersComponent implements OnInit {
 private service=inject(PlayerService);
 players:Player[]=[]; filtered:Player[]=[]; loading=false; loadError='';
 query=''; status=''; position=''; source='';
 statuses=['Registrado','En evaluación','Preseleccionado','Seleccionado','No seleccionado'];
 positions=['Portero','Defensa central','Lateral','Mediocampista','Extremo','Delantero','Otro'];
 ngOnInit(){this.load();}
 load(){this.loading=true;this.loadError='';this.service.list().subscribe({next:r=>{const body:any=r;const rows=Array.isArray(body)?body:(body?.players??body?.data?.players??body?.data??body?.results??[]);this.players=Array.isArray(rows)?rows:[];this.filter();this.loading=false;},error:e=>{this.players=[];this.filter();this.loading=false;this.loadError=e?.error?.message||'No se pudo cargar la base de talentos. Comprueba que el backend esté activo y que API_BASE_URL apunte a /api.';}});}
 filter(){this.filtered=this.players.filter(p=>
  (`${p.firstName} ${p.lastName} ${p.identification||''}`.toLowerCase().includes(this.query.toLowerCase())) &&
  (!this.status||p.status===this.status) && (!this.position||p.position===this.position) &&
  (!this.source||p.registrationSource===this.source));}
 clearFilters(){this.query='';this.status='';this.position='';this.source='';this.filter();}
 photoUrl(path:string){const origin=API_BASE_URL.replace(/\/api\/?$/,'');return /^https?:\/\//i.test(path)?path:`${origin}/${path.replace(/^\/+/,'')}`;}
 sourceLabel(source:string){return source==='online'?'En línea':source==='trial'?'Prueba':'Ojeador';}
 calculateAge(date:string){if(!date)return '—';const d=new Date(date),t=new Date();let a=t.getFullYear()-d.getFullYear();if(t.getMonth()<d.getMonth()||(t.getMonth()===d.getMonth()&&t.getDate()<d.getDate()))a--;return a;}
}
