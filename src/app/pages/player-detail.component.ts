
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

import { API_BASE_URL } from '../core/api.config';
import { PlayerService } from '../core/player.service';
import { EvaluationService } from '../core/evaluation.service';
import { Player, Evaluation } from '../core/models';
import { AuthService } from '../core/auth.service';

type DimensionKey =
  | 'technical'
  | 'physical'
  | 'tactical'
  | 'mental'
  | 'social';

interface Dimension {
  label: string;
  key: DimensionKey;
}

interface EvolutionPoint {
  x: number;
  y: number;
  score: number;
}

@Component({
  selector: 'app-player-detail',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    RouterLink,
    FormsModule,
    DatePipe
  ],
  template: `
    <div class="container-fluid py-4">

      <!-- CARGANDO -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="spinner-border text-success"></div>
        <p class="text-muted mt-3">
          Cargando información del jugador...
        </p>
      </div>

      <!-- CONTENIDO -->
      <div *ngIf="!loading && player">

        <!-- ENCABEZADO -->
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <a routerLink="/jugadores" class="back-link">
              <i class="bi bi-arrow-left"></i>
              Volver a jugadores
            </a>

            <h3 class="fw-bold mt-2 mb-1">
              Perfil del jugador
            </h3>

            <p class="text-muted mb-0">
              Información completa del talento registrado.
            </p>
          </div>

          <div class="d-flex gap-2 flex-wrap">
            <button
              *ngIf="auth.user()?.role === 'admin' || auth.user()?.role === 'scout'"
              class="btn btn-success"
              (click)="editPlayer()">
              <i class="bi bi-pencil-square"></i>
              Editar datos
            </button>
            <button
              class="btn btn-outline-secondary"
              routerLink="/jugadores">
              <i class="bi bi-list"></i>
              Listado
            </button>

            <button
              *ngIf="auth.user()?.role === 'admin'"
              class="btn btn-outline-danger"
              (click)="remove()">
              <i class="bi bi-trash"></i>
              Eliminar
            </button>
          </div>
        </div>

        <!-- PERFIL PRINCIPAL -->
        <div class="card border-0 shadow-sm mb-4 profile-card">
          <div class="card-body p-4">
            <div class="row align-items-center g-4">

              <div class="col-auto">
                <img
                  *ngIf="player.photo"
                  [src]="photoUrl(player.photo)"
                  class="profile-photo"
                  alt="Fotografía del jugador">

                <div
                  *ngIf="!player.photo"
                  class="profile-placeholder">
                  <i class="bi bi-person-fill"></i>
                </div>
              </div>

              <div class="col">
                <span class="badge status-badge mb-2">
                  {{ player.status || 'Registrado' }}
                </span>

                <h2 class="fw-bold mb-1">
                  {{ player.firstName }} {{ player.lastName }}
                </h2>

                <p class="text-muted mb-2">
                  {{ player.position || 'Posición no registrada' }}
                  <span *ngIf="player.category">
                    · {{ player.category }}
                  </span>
                </p>

                <div class="d-flex flex-wrap gap-3 profile-meta">
                  <span>
                    <i class="bi bi-calendar3"></i>
                    {{ playerAge !== null ? playerAge + ' años' : 'Edad no disponible' }}
                  </span>

                  <span>
                    <i class="bi bi-geo-alt"></i>
                    {{ player.city || 'Ciudad no registrada' }}
                  </span>

                  <span>
                    <i class="bi bi-dribbble"></i>
                    {{ player.dominantFoot || 'Pie no registrado' }}
                  </span>
                </div>
              </div>

            </div>
          </div>
        </div>

        <!-- INFORMACIÓN PERSONAL -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white py-3">
            <h5 class="fw-bold mb-0">
              <i class="bi bi-person-vcard text-success me-2"></i>
              Información personal
            </h5>
          </div>

          <div class="card-body">
            <div class="row g-3">

              <div class="col-md-4">
                <label>Nombre completo</label>
                <p>{{ player.firstName }} {{ player.lastName }}</p>
              </div>

              <div class="col-md-4">
                <label>Identificación</label>
                <p>{{ player.identification || 'No registrada' }}</p>
              </div>

              <div class="col-md-4">
                <label>Fecha de nacimiento</label>
                <p>
                  {{ player.birthDate
                    ? (player.birthDate | date:'dd/MM/yyyy')
                    : 'No registrada' }}
                </p>
              </div>

              <div class="col-md-4">
                <label>Edad</label>
                <p>
                  {{ playerAge !== null
                    ? playerAge + ' años'
                    : 'No disponible' }}
                </p>
              </div>

              <div class="col-md-4">
                <label>Nacionalidad</label>
                <p>{{ player.nationality || 'No registrada' }}</p>
              </div>

              <div class="col-md-4">
                <label>Teléfono</label>
                <p>{{ player.phone || 'No registrado' }}</p>
                <div class="d-flex gap-2 flex-wrap" *ngIf="player.phone">
                  <a class="btn btn-sm btn-success" [href]="whatsappLink(player.phone, player.firstName)"> <i class="bi bi-whatsapp"></i> WhatsApp</a>
                  <a *ngIf="player.email" class="btn btn-sm btn-outline-primary" [href]="emailLink(player.email, player.firstName)"><i class="bi bi-envelope"></i> Correo</a>
                </div>
              </div>

              <div class="col-md-4">
                <label>Correo electrónico</label>
                <p>{{ player.email || 'No registrado' }}</p>
              </div>

            </div>
          </div>
        </div>

        <!-- DIRECCIÓN -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white py-3">
            <h5 class="fw-bold mb-0">
              <i class="bi bi-geo-alt text-success me-2"></i>
              Dirección y ubicación
            </h5>
          </div>

          <div class="card-body">
            <div class="row g-3">

              <div class="col-md-4">
                <label>Provincia</label>
                <p>{{ player.province || 'No registrada' }}</p>
              </div>

              <div class="col-md-4">
                <label>Ciudad</label>
                <p>{{ player.city || 'No registrada' }}</p>
              </div>

              <div class="col-md-4">
                <label>Cantón</label>
                <p>{{ player.canton || 'No registrado' }}</p>
              </div>

              <div class="col-md-4">
                <label>Sector</label>
                <p>{{ player.sector || 'No registrado' }}</p>
              </div>

              <div class="col-md-4">
                <label>Calle principal</label>
                <p>{{ player.street || 'No registrada' }}</p>
              </div>

              <div class="col-md-4">
                <label>Calle secundaria</label>
                <p>{{ player.secondaryStreet || 'No registrada' }}</p>
              </div>

              <div class="col-12">
                <label>Referencia de ubicación</label>
                <p>{{ player.reference || 'No registrada' }}</p>
              </div>

            </div>
          </div>
        </div>

        <!-- INFORMACIÓN DEPORTIVA -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white py-3">
            <h5 class="fw-bold mb-0">
              <i class="bi bi-trophy text-success me-2"></i>
              Información deportiva
            </h5>
          </div>

          <div class="card-body">
            <div class="row g-3">

              <div class="col-md-4">
                <label>Posición</label>
                <p>{{ player.position || 'No registrada' }}</p>
              </div>

              <div class="col-md-4">
                <label>Categoría</label>
                <p>{{ player.category || 'No registrada' }}</p>
              </div>

              <div class="col-md-4">
                <label>Pie dominante</label>
                <p>{{ player.dominantFoot || 'No registrado' }}</p>
              </div>

              <div class="col-md-4">
                <label>Estatura</label>
                <p>
                  {{ player.heightCm != null
                    ? player.heightCm + ' cm'
                    : 'No registrada' }}
                </p>
              </div>

              <div class="col-md-4">
                <label>Peso</label>
                <p>
                  {{ player.weightKg != null
                    ? player.weightKg + ' kg'
                    : 'No registrado' }}
                </p>
              </div>

              <div class="col-md-4">
                <label>Experiencia</label>
                <p>
                  {{ player.experienceYears != null
                    ? player.experienceYears + ' años'
                    : 'No registrada' }}
                </p>
              </div>

              <div class="col-md-4">
                <label>Club actual</label>
                <p>{{ player.currentClub || 'Sin club registrado' }}</p>
              </div>

            </div>
          </div>
        </div>

        <!-- UBICACIÓN TÁCTICA -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white py-3">
            <h5 class="fw-bold mb-0">
              <i class="bi bi-diagram-3 text-success me-2"></i>
              Ubicación táctica del jugador
            </h5>
          </div>

          <div class="card-body">
            <p class="text-muted small mb-3">
              Ubicación referencial según la posición deportiva registrada.
            </p>

            <div class="football-field">

              <div class="field-line center-line"></div>
              <div class="center-circle"></div>
              <div class="center-spot"></div>

              <div class="penalty-area left-area"></div>
              <div class="penalty-area right-area"></div>

              <div class="goal left-goal"></div>
              <div class="goal right-goal"></div>

              <div
                class="tactical-player"
                [style.left]="pitchPosition.x + '%'"
                [style.top]="pitchPosition.y + '%'">

                <img
                  *ngIf="player.photo"
                  [src]="photoUrl(player.photo)"
                  [alt]="player.firstName + ' ' + player.lastName">

                <div
                  *ngIf="!player.photo"
                  class="tactical-avatar">
                  <i class="bi bi-person-fill"></i>
                </div>

                <div class="tactical-player-name">
                  {{ player.firstName }} {{ player.lastName }}
                </div>

                <span class="tactical-player-position">
                  {{ player.position || 'Sin posición' }}
                </span>

              </div>
            </div>

            <div class="text-center mt-3">
              <span class="badge bg-success">
                {{ player.position || 'Posición no registrada' }}
              </span>

              <p class="text-muted small mt-2 mb-0">
                Representación táctica referencial.
              </p>
            </div>
          </div>
        </div>

        <!-- ANÁLISIS DE RENDIMIENTO -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white py-3">
            <h5 class="fw-bold mb-0">
              <i class="bi bi-graph-up-arrow text-success me-2"></i>
              Análisis de rendimiento deportivo
            </h5>
          </div>

          <div class="card-body">

            <div *ngIf="loadingEvaluations" class="text-center py-4">
              <div class="spinner-border text-success"></div>
              <p class="text-muted mt-2">
                Consultando evaluaciones...
              </p>
            </div>

            <div
              *ngIf="evaluationError"
              class="alert alert-warning mb-0">
              No se pudieron consultar las evaluaciones del jugador.
            </div>

            <div
              *ngIf="!loadingEvaluations && !evaluationError && !hasEvaluations"
              class="text-center py-5">

              <i class="bi bi-clipboard-data display-4 text-muted"></i>

              <h6 class="fw-bold mt-3">
                Sin evaluaciones registradas
              </h6>

              <p class="text-muted mb-0">
                El análisis estará disponible cuando existan evaluaciones reales.
              </p>
            </div>

            <div
              *ngIf="!loadingEvaluations && hasEvaluations && latestEvaluation">

              <!-- ENCABEZADO DE EVALUACIÓN -->
              <div class="d-flex justify-content-between flex-wrap gap-2 mb-4">
                <div>
                  <h6 class="fw-bold mb-1">
                    Evaluación más reciente
                  </h6>

                  <small class="text-muted">
                    {{ getEvaluationDate(latestEvaluation) | date:'dd/MM/yyyy' }}
                  </small>
                </div>

                <span class="badge bg-success">
                  {{ evaluations.length }}
                  {{ evaluations.length === 1 ? 'evaluación' : 'evaluaciones' }}
                </span>
              </div>

              <!-- RESUMEN GENERAL -->
              <div class="row g-3 mb-4">

                <div class="col-md-4">
                  <div class="stat-card">
                    <span>Promedio general</span>
                    <strong>
                      {{ formatScore(getOverallAverage(latestEvaluation)) }}
                      <small>/10</small>
                    </strong>
                  </div>
                </div>

                <div class="col-md-4">
                  <div class="stat-card">
                    <span>Evaluaciones</span>
                    <strong>{{ evaluations.length }}</strong>
                  </div>
                </div>

                <div class="col-md-4">
                  <div class="stat-card">
                    <span>Recomendación</span>
                    <strong class="recommendation-text">
                      {{ latestEvaluation.recommendation || 'Pendiente' }}
                    </strong>
                  </div>
                </div>

              </div>

              <!-- RADAR Y PROMEDIOS -->
              <div class="row g-4 mb-4">

                <div class="col-lg-6">
                  <h6 class="fw-bold mb-3">
                    Radar de dimensiones deportivas
                  </h6>

                  <div *ngIf="radarAvailable" class="radar-container">
                    <svg viewBox="0 0 200 200" class="radar-chart">

                      <polygon
                        points="100,25 161.7,80 138.2,152.5 61.8,152.5 38.3,80"
                        class="radar-grid">
                      </polygon>

                      <polygon
                        points="100,62.5 130.9,90 119.1,126.2 80.9,126.2 69.1,90"
                        class="radar-grid">
                      </polygon>

                      <polygon
                        points="100,100 100,100 100,100 100,100 100,100"
                        class="radar-grid">
                      </polygon>

                      <line x1="100" y1="100" x2="100" y2="25" class="radar-axis"/>
                      <line x1="100" y1="100" x2="161.7" y2="80" class="radar-axis"/>
                      <line x1="100" y1="100" x2="138.2" y2="152.5" class="radar-axis"/>
                      <line x1="100" y1="100" x2="61.8" y2="152.5" class="radar-axis"/>
                      <line x1="100" y1="100" x2="38.3" y2="80" class="radar-axis"/>

                      <polygon
                        [attr.points]="getRadarPoints(latestEvaluation)"
                        class="radar-area">
                      </polygon>

                      <circle
                        *ngFor="let point of getRadarCoordinates(latestEvaluation)"
                        [attr.cx]="point.x"
                        [attr.cy]="point.y"
                        r="2.5"
                        class="radar-point">
                      </circle>

                    </svg>
                  </div>

                  <p *ngIf="!radarAvailable" class="text-muted small">
                    Se necesitan puntuaciones disponibles en las cinco dimensiones
                    para construir el radar.
                  </p>

                  <div class="radar-legend">
                    <span>Técnica</span>
                    <span>Física</span>
                    <span>Táctica</span>
                    <span>Mental</span>
                    <span>Social</span>
                  </div>
                </div>

                <!-- PROMEDIOS -->
                <div class="col-lg-6">
                  <h6 class="fw-bold mb-3">
                    Resumen por dimensión
                  </h6>

                  <div
                    *ngFor="let dimension of dimensions"
                    class="dimension-item mb-3">

                    <div class="d-flex justify-content-between mb-1">
                      <span>{{ dimension.label }}</span>

                      <strong>
                        {{ formatScore(
                          getDimensionAverage(
                            latestEvaluation,
                            dimension.key
                          )
                        ) }}
                      </strong>
                    </div>

                    <div class="progress" style="height: 9px;">
                      <div
                        class="progress-bar bg-success"
                        [style.width]="getProgressWidth(
                          latestEvaluation,
                          dimension.key
                        )">
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              <!-- EVOLUCIÓN HISTÓRICA -->
              <hr>

              <div class="mb-4">
                <h6 class="fw-bold mb-1">
                  Evolución histórica del rendimiento
                </h6>

                <p class="text-muted small mb-3">
                  Comparación de las cinco dimensiones a través de las
                  evaluaciones registradas.
                </p>

                <div
                  *ngIf="evolutionEvaluations.length >= 2; else insufficientHistory"
                  class="evolution-container">

                  <svg
                    viewBox="0 0 600 260"
                    preserveAspectRatio="xMidYMid meet"
                    class="evolution-chart">

                    <g class="evolution-grid">
                      <line x1="45" y1="25" x2="575" y2="25"/>
                      <line x1="45" y1="75" x2="575" y2="75"/>
                      <line x1="45" y1="125" x2="575" y2="125"/>
                      <line x1="45" y1="175" x2="575" y2="175"/>
                      <line x1="45" y1="225" x2="575" y2="225"/>
                    </g>

                    <g class="evolution-scale">
                      <text x="35" y="29">10</text>
                      <text x="35" y="79">8</text>
                      <text x="35" y="129">6</text>
                      <text x="35" y="179">4</text>
                      <text x="35" y="229">1</text>
                    </g>

                    <polyline
                      *ngIf="getEvolutionPoints('technical')"
                      [attr.points]="getEvolutionPoints('technical')"
                      class="evolution-line technical-line"/>

                    <polyline
                      *ngIf="getEvolutionPoints('physical')"
                      [attr.points]="getEvolutionPoints('physical')"
                      class="evolution-line physical-line"/>

                    <polyline
                      *ngIf="getEvolutionPoints('tactical')"
                      [attr.points]="getEvolutionPoints('tactical')"
                      class="evolution-line tactical-line"/>

                    <polyline
                      *ngIf="getEvolutionPoints('mental')"
                      [attr.points]="getEvolutionPoints('mental')"
                      class="evolution-line mental-line"/>

                    <polyline
                      *ngIf="getEvolutionPoints('social')"
                      [attr.points]="getEvolutionPoints('social')"
                      class="evolution-line social-line"/>

                    <g *ngFor="let dimension of dimensions">
                      <circle
                        *ngFor="let point of getEvolutionCoordinates(dimension.key)"
                        [attr.cx]="point.x"
                        [attr.cy]="point.y"
                        r="4"
                        [attr.class]="'evolution-point ' + dimension.key + '-point'">
                        <title>
                          {{ dimension.label }}:
                          {{ point.score.toFixed(1) }}/10
                        </title>
                      </circle>
                    </g>

                  </svg>

                  <div class="evolution-dates">
                    <span>{{ getEvolutionDateLabel(0) }}</span>
                    <span>{{ getEvolutionDateLabel(evolutionEvaluations.length - 1) }}</span>
                  </div>

                  <div class="evolution-legend">
                    <span class="legend-technical">Técnica</span>
                    <span class="legend-physical">Física</span>
                    <span class="legend-tactical">Táctica</span>
                    <span class="legend-mental">Mental</span>
                    <span class="legend-social">Social</span>
                  </div>

                </div>

                <ng-template #insufficientHistory>
                  <div class="alert alert-light border">
                    Se necesitan al menos dos evaluaciones con puntuaciones
                    para visualizar la evolución histórica.
                  </div>
                </ng-template>
              </div>

              <!-- HABILIDADES TÉCNICAS -->
              <hr>

              <h6 class="fw-bold mb-3">
                Habilidades técnicas
              </h6>

              <div
                *ngFor="let skill of getTechnicalSkills(latestEvaluation)"
                class="mb-3">

                <div class="d-flex justify-content-between mb-1">
                  <span>{{ skill.label }}</span>
                  <strong>{{ formatScore(skill.value) }}</strong>
                </div>

                <div class="progress" style="height: 8px;">
                  <div
                    class="progress-bar bg-success"
                    [style.width]="getSkillProgress(skill.value)">
                  </div>
                </div>
              </div>

              <!-- INDICADORES POR DIMENSIÓN -->
              <hr>

              <h6 class="fw-bold mb-3">
                Indicadores de evaluación
              </h6>

              <div class="row g-4">

                <div class="col-lg-6">
                  <h6 class="dimension-heading technical-heading">
                    Técnica
                  </h6>

                  <div *ngFor="let skill of getTechnicalSkills(latestEvaluation)"
                       class="indicator-row">
                    <span>{{ skill.label }}</span>
                    <strong>{{ formatScore(skill.value) }}</strong>
                  </div>
                </div>

                <div class="col-lg-6">
                  <h6 class="dimension-heading physical-heading">
                    Física
                  </h6>

                  <div *ngFor="let skill of getDimensionSkills(latestEvaluation, 'physical')"
                       class="indicator-row">
                    <span>{{ skill.label }}</span>
                    <strong>{{ formatScore(skill.value) }}</strong>
                  </div>
                </div>

                <div class="col-lg-6">
                  <h6 class="dimension-heading tactical-heading">
                    Táctica
                  </h6>

                  <div *ngFor="let skill of getDimensionSkills(latestEvaluation, 'tactical')"
                       class="indicator-row">
                    <span>{{ skill.label }}</span>
                    <strong>{{ formatScore(skill.value) }}</strong>
                  </div>
                </div>

                <div class="col-lg-6">
                  <h6 class="dimension-heading mental-heading">
                    Mental
                  </h6>

                  <div *ngFor="let skill of getDimensionSkills(latestEvaluation, 'mental')"
                       class="indicator-row">
                    <span>{{ skill.label }}</span>
                    <strong>{{ formatScore(skill.value) }}</strong>
                  </div>
                </div>

                <div class="col-lg-6">
                  <h6 class="dimension-heading social-heading">
                    Social
                  </h6>

                  <div *ngFor="let skill of getDimensionSkills(latestEvaluation, 'social')"
                       class="indicator-row">
                    <span>{{ skill.label }}</span>
                    <strong>{{ formatScore(skill.value) }}</strong>
                  </div>
                </div>

              </div>

              <!-- PRUEBAS FÍSICAS -->
              <hr>

              <h6 class="fw-bold mb-3">
                Pruebas físicas
              </h6>

              <div class="row g-3">

                <div class="col-md-4">
                  <div class="physical-test-card">
                    <span>Sprint</span>
                    <strong>
                      {{ latestEvaluation.physicalTests?.sprintTime != null
                        ? latestEvaluation.physicalTests?.sprintTime + ' s'
                        : 'No registrado' }}
                    </strong>
                  </div>
                </div>

                <div class="col-md-4">
                  <div class="physical-test-card">
                    <span>Resistencia</span>
                    <strong>
                      {{ latestEvaluation.physicalTests?.enduranceResult != null
                        ? latestEvaluation.physicalTests?.enduranceResult
                        : 'No registrada' }}
                    </strong>
                  </div>
                </div>

                <div class="col-md-4">
                  <div class="physical-test-card">
                    <span>Salto</span>
                    <strong>
                      {{ latestEvaluation.physicalTests?.jumpHeight != null
                        ? latestEvaluation.physicalTests?.jumpHeight + ' cm'
                        : 'No registrado' }}
                    </strong>
                  </div>
                </div>

              </div>

              <!-- FORTALEZAS Y MEJORAS -->
              <hr>

              <div class="row g-3">

                <div class="col-md-6">
                  <h6 class="fw-bold">
                    <i class="bi bi-check-circle text-success me-1"></i>
                    Fortalezas
                  </h6>

                  <p>
                    {{ latestEvaluation.strengths || 'Sin información registrada.' }}
                  </p>
                </div>

                <div class="col-md-6">
                  <h6 class="fw-bold">
                    <i class="bi bi-arrow-up-circle text-warning me-1"></i>
                    Aspectos por mejorar
                  </h6>

                  <p>
                    {{ latestEvaluation.improvements || 'Sin información registrada.' }}
                  </p>
                </div>

                <div class="col-12">
                  <h6 class="fw-bold">
                    Comentarios del evaluador
                  </h6>

                  <p>
                    {{ latestEvaluation.comments || 'Sin comentarios registrados.' }}
                  </p>
                </div>

                <div class="col-12">
                  <h6 class="fw-bold">Recomendación</h6>

                  <span
                    *ngIf="latestEvaluation.recommendation"
                    class="badge bg-success">
                    {{ latestEvaluation.recommendation }}
                  </span>

                  <span
                    *ngIf="!latestEvaluation.recommendation"
                    class="text-muted">
                    No registrada
                  </span>
                </div>

              </div>

              <!-- HISTORIAL -->
              <hr>

              <h6 class="fw-bold mb-3">
                Historial de evaluaciones
              </h6>

              <div class="table-responsive">
                <table class="table table-hover align-middle">

                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Técnica</th>
                      <th>Física</th>
                      <th>Táctica</th>
                      <th>Mental</th>
                      <th>Social</th>
                      <th>Promedio</th>
                      <th>Recomendación</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr *ngFor="let evaluation of evaluations">

                      <td>
                        {{ getEvaluationDate(evaluation) | date:'dd/MM/yyyy' }}
                      </td>

                      <td>
                        {{ formatScore(getDimensionAverage(evaluation, 'technical')) }}
                      </td>

                      <td>
                        {{ formatScore(getDimensionAverage(evaluation, 'physical')) }}
                      </td>

                      <td>
                        {{ formatScore(getDimensionAverage(evaluation, 'tactical')) }}
                      </td>

                      <td>
                        {{ formatScore(getDimensionAverage(evaluation, 'mental')) }}
                      </td>

                      <td>
                        {{ formatScore(getDimensionAverage(evaluation, 'social')) }}
                      </td>

                      <td>
                        <strong>
                          {{ formatScore(getOverallAverage(evaluation)) }}
                        </strong>
                      </td>

                      <td>
                        {{ evaluation.recommendation || 'No registrada' }}
                      </td>

                    </tr>
                  </tbody>

                </table>
              </div>

            </div>
          </div>
        </div>

        <!-- REPRESENTANTE LEGAL -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white py-3">
            <h5 class="fw-bold mb-0">
              <i class="bi bi-people text-success me-2"></i>
              Representante legal
            </h5>
          </div>

          <div class="card-body">

            <div *ngIf="player.guardian; else noGuardian">
              <div class="row g-3">

                <div class="col-md-4">
                  <label>Nombre</label>
                  <p>{{ player.guardian.name || 'No registrado' }}</p>
                </div>

                <div class="col-md-4">
                  <label>Parentesco</label>
                  <p>{{ player.guardian.relationship || 'No registrado' }}</p>
                </div>

                <div class="col-md-4">
                  <label>Teléfono</label>
                  <p>{{ player.guardian.phone || 'No registrado' }}</p>
                </div>

                <div class="col-md-4">
                  <label>Correo electrónico</label>
                  <p>{{ player.guardian.email || 'No registrado' }}</p>
                  <div class="d-flex gap-2 flex-wrap" *ngIf="player.guardian.phone || player.guardian.email">
                    <a *ngIf="player.guardian.phone" class="btn btn-sm btn-success" [href]="whatsappLink(player.guardian.phone, player.guardian.name || 'representante')"><i class="bi bi-whatsapp"></i> WhatsApp</a>
                    <a *ngIf="player.guardian.email" class="btn btn-sm btn-outline-primary" [href]="emailLink(player.guardian.email, player.guardian.name || 'representante')"><i class="bi bi-envelope"></i> Correo</a>
                  </div>
                </div>

                <div class="col-md-4">
                  <label>Autorización</label>
                  <p>
                    <span
                      class="badge"
                      [class.bg-success]="player.guardian.consent"
                      [class.bg-danger]="!player.guardian.consent">
                      {{ player.guardian.consent ? 'Autorizado' : 'No autorizado' }}
                    </span>
                  </p>
                </div>

                <div class="col-md-4">
                  <label>Fecha de autorización</label>
                  <p>
                    {{ player.guardian.consentDate
                      ? (player.guardian.consentDate | date:'dd/MM/yyyy')
                      : 'No registrada' }}
                  </p>
                </div>

              </div>
            </div>

            <ng-template #noGuardian>
              <p class="text-muted mb-0">
                No se ha registrado información del representante legal.
              </p>
            </ng-template>

          </div>
        </div>

        <!-- GALERÍA FOTOGRÁFICA -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white py-3">
            <h5 class="fw-bold mb-0">
              <i class="bi bi-images text-success me-2"></i>
              Galería fotográfica
            </h5>
          </div>

          <div class="card-body">

            <div
              *ngIf="player.gallery?.length"
              class="media-gallery">

              <div
                *ngFor="let photo of player.gallery"
                class="gallery-item">

                <a
                  [href]="photoUrl(photo.url)"
                  target="_blank"
                  rel="noopener noreferrer">

                  <img
                    [src]="photoUrl(photo.url)"
                    [alt]="photo.originalName || 'Fotografía del jugador'">
                </a>

                <p>
                  {{ photo.originalName || 'Fotografía' }}
                </p>

              </div>
            </div>

            <p
              *ngIf="!player.gallery?.length"
              class="text-muted mb-0">
              No hay fotografías adicionales registradas.
            </p>

          </div>
        </div>

        <!-- VIDEOS -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white py-3">
            <h5 class="fw-bold mb-0">
              <i class="bi bi-camera-video text-success me-2"></i>
              Videos y material audiovisual
            </h5>
          </div>

          <div class="card-body">

            <div
              *ngIf="player.videos?.length"
              class="video-gallery">

              <div
                *ngFor="let video of player.videos"
                class="video-item">

                <video
                  controls
                  preload="metadata"
                  playsinline
                  [src]="videoUrl(video.url)">
                </video>

                <div class="d-flex justify-content-between align-items-center gap-2 mt-2">
                  <span class="video-name">
                    {{ video.originalName || 'Video del jugador' }}
                  </span>

                  <a
                    class="btn btn-sm btn-outline-success"
                    [href]="videoUrl(video.url)"
                    target="_blank"
                    rel="noopener noreferrer">
                    <i class="bi bi-box-arrow-up-right"></i>
                  </a>
                </div>

              </div>
            </div>

            <p
              *ngIf="!player.videos?.length"
              class="text-muted mb-0">
              No hay videos registrados para este jugador.
            </p>

          </div>
        </div>

        <!-- SEGUIMIENTO -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white py-3">
            <h5 class="fw-bold mb-0">
              <i class="bi bi-clipboard-check text-success me-2"></i>
              Seguimiento del jugador
            </h5>
          </div>

          <div class="card-body">
            <div class="row g-3">

              <div class="col-md-5">
                <label class="form-label fw-semibold">
                  Estado del jugador
                </label>

                <select
                  class="form-select"
                  [(ngModel)]="newStatus">

                  <option
                    *ngFor="let status of statuses"
                    [value]="status">
                    {{ status }}
                  </option>

                </select>
              </div>

              <div class="col-12">
                <label class="form-label fw-semibold">
                  Observaciones y seguimiento
                </label>

                <textarea
                  class="form-control"
                  rows="4"
                  [(ngModel)]="notes"
                  placeholder="Escribe observaciones sobre el rendimiento, evolución o seguimiento del jugador...">
                </textarea>
              </div>

              <div class="col-12">
                <button
                  class="btn btn-success"
                  (click)="saveFollowup()">
                  <i class="bi bi-save me-1"></i>
                  Guardar seguimiento
                </button>
              </div>

            </div>
          </div>
        </div>

        <!-- INFORMACIÓN DEL REGISTRO -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white py-3">
            <h5 class="fw-bold mb-0">
              <i class="bi bi-clock-history text-success me-2"></i>
              Información del registro
            </h5>
          </div>

          <div class="card-body">
            <div class="row g-3">

              <div class="col-md-4">
                <label>Origen del registro</label>
                <p>{{ sourceLabel(player.registrationSource) }}</p>
              </div>

              <div class="col-md-4">
                <label>Registrado por</label>
                <p>{{ player.scout?.name || 'Sistema' }}</p>
              </div>

              <div class="col-md-4">
                <label>Fecha de creación</label>
                <p>
                  {{ player.createdAt
                    ? (player.createdAt | date:'dd/MM/yyyy HH:mm')
                    : 'No disponible' }}
                </p>
              </div>

              <div class="col-md-4">
                <label>Última actualización</label>
                <p>
                  {{ player.updatedAt
                    ? (player.updatedAt | date:'dd/MM/yyyy HH:mm')
                    : 'No disponible' }}
                </p>
              </div>

            </div>
          </div>
        </div>

      </div>

      <!-- JUGADOR NO ENCONTRADO -->
      <div
        *ngIf="!loading && !player"
        class="card border-0 shadow-sm text-center p-5">

        <i class="bi bi-person-x display-3 text-muted"></i>

        <h4 class="fw-bold mt-3">
          Jugador no encontrado
        </h4>

        <p class="text-muted">
          No se pudo encontrar la información solicitada.
        </p>

        <div>
          <button
            class="btn btn-success"
            routerLink="/jugadores">
            Volver al listado
          </button>
        </div>

      </div>

    </div>
  `,

  styles: [`
    .back-link {
      color: #287c54;
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
    }

    .back-link:hover {
      text-decoration: underline;
    }

    .profile-card {
      border-radius: 14px;
    }

    .profile-photo,
    .profile-placeholder {
      width: 125px;
      height: 125px;
      border-radius: 14px;
      object-fit: cover;
    }

    .profile-placeholder {
      background: #e9f3ed;
      color: #287c54;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 55px;
    }

    .profile-meta {
      color: #718078;
      font-size: 13px;
    }

    .profile-meta i {
      color: #287c54;
      margin-right: 4px;
    }

    .status-badge {
      background: #e7f4ec;
      color: #287c54;
    }

    .card {
      border-radius: 12px;
      overflow: hidden;
    }

    .card-header {
      border-bottom: 1px solid #edf0ed;
    }

    .card-header h5 {
      font-size: 15px;
    }

    label {
      display: block;
      color: #849087;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 5px;
    }

    .card-body p {
      color: #26352c;
      font-size: 14px;
      margin-bottom: 0;
      overflow-wrap: anywhere;
    }

    /* RESUMEN */
    .stat-card {
      height: 100%;
      padding: 18px;
      background: #f5f9f6;
      border: 1px solid #e5eee7;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .stat-card span {
      color: #718078;
      font-size: 12px;
      font-weight: 600;
    }

    .stat-card strong {
      color: #287c54;
      font-size: 25px;
    }

    .stat-card strong small {
      font-size: 13px;
    }

    .recommendation-text {
      font-size: 16px !important;
    }

    /* CAMPO TÁCTICO */
    .football-field {
      position: relative;
      width: 100%;
      max-width: 850px;
      aspect-ratio: 16 / 9;
      margin: 20px auto;
      overflow: hidden;
      border: 3px solid white;
      border-radius: 12px;
      background: repeating-linear-gradient(
        90deg,
        #277c45 0,
        #277c45 10%,
        #318b50 10%,
        #318b50 20%
      );
      box-shadow: inset 0 0 0 1px #dce5df;
    }

    .football-field::before {
      content: '';
      position: absolute;
      inset: 0;
      border: 2px solid rgba(255,255,255,.85);
      pointer-events: none;
    }

    .center-line {
      position: absolute;
      height: 100%;
      width: 2px;
      background: rgba(255,255,255,.8);
      left: 50%;
    }

    .center-circle {
      position: absolute;
      width: 22%;
      aspect-ratio: 1;
      border: 2px solid rgba(255,255,255,.8);
      border-radius: 50%;
      left: 50%;
      top: 50%;
      transform: translate(-50%,-50%);
    }

    .center-spot {
      position: absolute;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: white;
      left: 50%;
      top: 50%;
      transform: translate(-50%,-50%);
    }

    .penalty-area {
      position: absolute;
      top: 25%;
      height: 50%;
      width: 13%;
      border: 2px solid rgba(255,255,255,.8);
    }

    .left-area {
      left: 0;
    }

    .right-area {
      right: 0;
    }

    .goal {
      position: absolute;
      top: 39%;
      height: 22%;
      width: 3%;
      border: 2px solid white;
    }

    .left-goal {
      left: -2%;
    }

    .right-goal {
      right: -2%;
    }

    .tactical-player {
      position: absolute;
      z-index: 2;
      transform: translate(-50%,-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 105px;
      text-align: center;
    }

    .tactical-player img,
    .tactical-avatar {
      width: 62px;
      height: 62px;
      object-fit: cover;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 3px 12px rgba(0,0,0,.35);
      background: #e9f3ed;
    }

    .tactical-avatar {
      display: flex;
      align-items: center;
      justify-content: center;
      color: #287c54;
      font-size: 32px;
    }

    .tactical-player-name {
      margin-top: 5px;
      padding: 3px 7px;
      border-radius: 5px;
      background: white;
      color: #183c29;
      font-size: 11px;
      font-weight: 800;
      line-height: 1.2;
      max-width: 125px;
      overflow-wrap: anywhere;
    }

    .tactical-player-position {
      color: white;
      font-size: 10px;
      font-weight: 700;
      margin-top: 3px;
      text-shadow: 1px 1px 3px #000;
    }

    /* RADAR */
    .radar-container {
      max-width: 300px;
      margin: auto;
    }

    .radar-chart {
      display: block;
      width: 100%;
      height: auto;
    }

    .radar-grid {
      fill: none;
      stroke: #dce5df;
      stroke-width: 1;
    }

    .radar-axis {
      stroke: #dce5df;
      stroke-width: 1;
    }

    .radar-area {
      fill: rgba(40,124,84,.2);
      stroke: #287c54;
      stroke-width: 2;
    }

    .radar-point {
      fill: #287c54;
      stroke: white;
      stroke-width: 1;
    }

    .radar-legend {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 10px;
      font-size: 11px;
      color: #718078;
      margin-top: 10px;
    }

    /* EVOLUCIÓN */
    .evolution-container {
      width: 100%;
      max-width: 850px;
      margin: 0 auto;
    }

    .evolution-chart {
      display: block;
      width: 100%;
      height: auto;
      overflow: visible;
    }

    .evolution-grid line {
      stroke: #e5ebe6;
      stroke-width: 1;
      stroke-dasharray: 4 4;
    }

    .evolution-scale {
      fill: #849087;
      font-size: 11px;
      text-anchor: end;
    }

    .evolution-line {
      fill: none;
      stroke-width: 3;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .technical-line {
      stroke: #287c54;
    }

    .physical-line {
      stroke: #3186c8;
    }

    .tactical-line {
      stroke: #e5a33c;
    }

    .mental-line {
      stroke: #8c67c5;
    }

    .social-line {
      stroke: #d46b77;
    }

    .evolution-point {
      stroke: white;
      stroke-width: 2;
    }

    .technical-point {
      fill: #287c54;
    }

    .physical-point {
      fill: #3186c8;
    }

    .tactical-point {
      fill: #e5a33c;
    }

    .mental-point {
      fill: #8c67c5;
    }

    .social-point {
      fill: #d46b77;
    }

    .evolution-dates {
      display: flex;
      justify-content: space-between;
      color: #718078;
      font-size: 11px;
      margin: 0 4%;
    }

    .evolution-legend {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 16px;
      margin-top: 18px;
      font-size: 12px;
    }

    .evolution-legend span::before {
      content: '';
      display: inline-block;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      margin-right: 6px;
    }

    .legend-technical::before {
      background: #287c54;
    }

    .legend-physical::before {
      background: #3186c8;
    }

    .legend-tactical::before {
      background: #e5a33c;
    }

    .legend-mental::before {
      background: #8c67c5;
    }

    .legend-social::before {
      background: #d46b77;
    }

    /* INDICADORES */
    .dimension-heading {
      font-size: 13px;
      font-weight: 700;
      padding-bottom: 8px;
      border-bottom: 2px solid #edf0ed;
    }

    .technical-heading {
      color: #287c54;
    }

    .physical-heading {
      color: #3186c8;
    }

    .tactical-heading {
      color: #d4942e;
    }

    .mental-heading {
      color: #8c67c5;
    }

    .social-heading {
      color: #d46b77;
    }

    .indicator-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #f0f2f0;
      font-size: 13px;
      color: #536158;
    }

    .indicator-row strong {
      color: #26352c;
    }

    /* PRUEBAS FÍSICAS */
    .physical-test-card {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 16px;
      border-radius: 10px;
      background: #f5f9f6;
      border: 1px solid #e5eee7;
    }

    .physical-test-card span {
      color: #718078;
      font-size: 12px;
    }

    .physical-test-card strong {
      color: #287c54;
      font-size: 20px;
    }

    /* GALERÍA */
    .media-gallery {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
      gap: 16px;
    }

    .gallery-item {
      min-width: 0;
    }

    .gallery-item img {
      width: 100%;
      height: 170px;
      object-fit: cover;
      border-radius: 10px;
      background: #f1f4f1;
      transition: transform .2s ease;
    }

    .gallery-item img:hover {
      transform: scale(1.02);
    }

    .gallery-item p {
      font-size: 12px;
      color: #718078;
      margin-top: 7px;
    }

    /* VIDEOS */
    .video-gallery {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 20px;
    }

    .video-item {
      min-width: 0;
      background: #f7f9f7;
      padding: 10px;
      border-radius: 12px;
    }

    .video-item video {
      display: block;
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: contain;
      background: #111;
      border-radius: 8px;
    }

    .video-name {
      font-size: 12px;
      color: #536158;
      overflow-wrap: anywhere;
    }

    @media (max-width: 576px) {
      .profile-photo,
      .profile-placeholder {
        width: 95px;
        height: 95px;
      }

      .profile-placeholder {
        font-size: 40px;
      }

      .video-gallery {
        grid-template-columns: 1fr;
      }

      .tactical-player {
        width: 75px;
      }

      .tactical-player img,
      .tactical-avatar {
        width: 42px;
        height: 42px;
      }

      .tactical-player-name {
        font-size: 9px;
        max-width: 90px;
      }

      .tactical-player-position {
        font-size: 8px;
      }

      .evolution-legend {
        gap: 9px;
        font-size: 10px;
      }

      .stat-card strong {
        font-size: 21px;
      }
    }
  `]
})
export class PlayerDetailComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PlayerService);
  private evaluationService = inject(EvaluationService);

  public auth = inject(AuthService);

  player: Player | null = null;
  loading = true;

  evaluations: Evaluation[] = [];
  loadingEvaluations = false;
  evaluationError = false;

  newStatus = 'Registrado';
  notes = '';

  pitchPosition = { x: 50, y: 50 };

  readonly apiOrigin = API_BASE_URL.replace(/\/api\/?$/, '');

  public statuses: string[] = [
    'Registrado',
    'En evaluación',
    'Preseleccionado',
    'Seleccionado',
    'No seleccionado'
  ];

  public dimensions: Dimension[] = [
    { label: 'Técnica', key: 'technical' },
    { label: 'Física', key: 'physical' },
    { label: 'Táctica', key: 'tactical' },
    { label: 'Mental', key: 'mental' },
    { label: 'Social', key: 'social' }
  ];

  get hasEvaluations(): boolean {
    return this.evaluations.length > 0;
  }

  get latestEvaluation(): Evaluation | null {
    return this.evaluations[0] || null;
  }

  get playerAge(): number | null {
    return this.calculateAge(this.player?.birthDate);
  }

  get radarAvailable(): boolean {
    if (!this.latestEvaluation) return false;

    return this.dimensions.every(dimension =>
      this.getDimensionAverage(
        this.latestEvaluation!,
        dimension.key
      ) !== null
    );
  }

  get evolutionEvaluations(): Evaluation[] {
    return [...this.evaluations]
      .filter(evaluation =>
        this.dimensions.some(dimension =>
          this.getDimensionAverage(
            evaluation,
            dimension.key
          ) !== null
        )
      )
      .reverse();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.loading = false;
      return;
    }

    this.service.get(id).subscribe({
      next: (raw: any) => {
        const response: Player = raw?.player ?? raw?.data?.player ?? raw?.data ?? raw;
        if (!response || !response._id) { this.loading=false; Swal.fire({icon:'error',title:'Respuesta inválida',text:'La API no devolvió el expediente del jugador.'}); return; }
        this.player = response;

        this.newStatus = response.status || 'Registrado';
        this.notes = response.notes || '';

        this.pitchPosition = this.getPitchPosition();

        this.loadEvaluations(id);

        this.loading = false;
      },

      error: () => {
        this.loading = false;

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo cargar la información del jugador.'
        });
      }
    });
  }

  editPlayer(): void { if (this.player?._id) this.router.navigate(['/jugadores', this.player._id, 'editar']); }

  whatsappLink(phone: string, name = ''): string {
    let number = String(phone || '').replace(/\D/g, '');
    if (number.startsWith('0')) number = '593' + number.slice(1);
    else if (!number.startsWith('593') && number.length === 9) number = '593' + number;
    return `https://wa.me/${number}?text=${encodeURIComponent(`Hola ${name}, te contactamos desde Fútbol Scout.`)}`;
  }

  emailLink(email: string, name = ''): string {
    return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Contacto desde Fútbol Scout')}&body=${encodeURIComponent(`Hola ${name},\n\nTe contactamos desde Fútbol Scout.`)}`;
  }

  // ==========================================
  // CARGA DE EVALUACIONES
  // ==========================================

  loadEvaluations(playerId: string): void {
    this.loadingEvaluations = true;
    this.evaluationError = false;

    this.evaluationService.getByPlayer(playerId).subscribe({
      next: (response: Evaluation[]) => {
        const safeResponse = Array.isArray(response)
          ? response
          : [];

        this.evaluations = [...safeResponse].sort((a, b) => {
          const dateA = new Date(
            a.evaluationDate || a.createdAt || 0
          ).getTime();

          const dateB = new Date(
            b.evaluationDate || b.createdAt || 0
          ).getTime();

          return dateB - dateA;
        });

        this.loadingEvaluations = false;
      },

      error: () => {
        this.evaluations = [];
        this.evaluationError = true;
        this.loadingEvaluations = false;
      }
    });
  }

  // ==========================================
  // POSICIÓN TÁCTICA
  // ==========================================

  getPitchPosition(): { x: number; y: number } {
    const rawPosition = this.player?.position || '';

    const position = rawPosition
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[_-]/g, ' ')
      .replace(/[()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

   const tokens: string[] = position.match(/[a-z0-9]+/g) || [];

    const has = (...terms: string[]): boolean =>
      terms.some(term => position.includes(term));

    const exact = (...terms: string[]): boolean =>
      terms.some(term => tokens.includes(term));

    const left =
      has('izquierdo', 'izquierda', 'left') ||
      exact('li', 'lb', 'lwb', 'lcb', 'lcdm', 'lcm', 'lcam', 'lw', 'lwf', 'ei', 'mi');

    const right =
      has('derecho', 'derecha', 'right') ||
      exact('ld', 'rb', 'rwb', 'rcb', 'rcdm', 'rcm', 'rcam', 'rw', 'rwf', 'ed', 'md');

    const side = left ? 'left' : right ? 'right' : 'center';

    // PORTERO
    if (
      has('portero', 'arquero', 'guardameta') ||
      exact('por', 'gk')
    ) {
      return { x: 7, y: 50 };
    }

    // LATERALES Y CARRILEROS
    if (
      has('lateral', 'carrilero', 'wing back') ||
      exact('li', 'ld', 'lb', 'rb', 'lwb', 'rwb')
    ) {
      if (side === 'left') return { x: 25, y: 15 };
      if (side === 'right') return { x: 25, y: 85 };
      return { x: 25, y: 50 };
    }

    // DEFENSAS CENTRALES
    if (
      has('defensa central', 'central defensivo', 'zaguero') ||
      exact('dfc', 'cb', 'lcb', 'rcb')
    ) {
      if (side === 'left') return { x: 27, y: 37 };
      if (side === 'right') return { x: 27, y: 63 };
      return { x: 27, y: 50 };
    }

    // MEDIOCENTRO DEFENSIVO
    if (
      has(
        'mediocentro defensivo',
        'volante defensivo',
        'pivote defensivo',
        'medio defensivo'
      ) ||
      exact('mcd', 'cdm', 'mcdi', 'mcdd', 'lcdm', 'rcdm')
    ) {
      if (side === 'left') return { x: 41, y: 35 };
      if (side === 'right') return { x: 41, y: 65 };
      return { x: 41, y: 50 };
    }

    // MEDIOCENTRO OFENSIVO
    if (
      has(
        'mediocentro ofensivo',
        'volante ofensivo',
        'mediapunta',
        'enganche'
      ) ||
      exact('mco', 'cam', 'mcoi', 'mcod', 'lcam', 'rcam')
    ) {
      if (side === 'left') return { x: 67, y: 35 };
      if (side === 'right') return { x: 67, y: 65 };
      return { x: 67, y: 50 };
    }

    // INTERIORES Y MEDIOCAMPISTAS
    if (
      has(
        'interior',
        'mediocentro',
        'volante central',
        'mediocampista central'
      ) ||
      exact('mc', 'cm', 'mi', 'md', 'lcm', 'rcm')
    ) {
      if (side === 'left') return { x: 53, y: 30 };
      if (side === 'right') return { x: 53, y: 70 };
      return { x: 53, y: 50 };
    }

    // EXTREMOS
    if (
      has('extremo', 'winger') ||
      exact('ei', 'ed', 'lw', 'rw', 'lwf', 'rwf')
    ) {
      if (side === 'left') return { x: 81, y: 15 };
      if (side === 'right') return { x: 81, y: 85 };
      return { x: 81, y: 50 };
    }

    // SEGUNDO DELANTERO
    if (
      has(
        'segundo delantero',
        'delantero acompanante',
        'media punta delantero'
      ) ||
      exact('sd', 'ss')
    ) {
      return { x: 84, y: 50 };
    }

    // DELANTERO CENTRO
    if (
      has(
        'delantero centro',
        'centro delantero',
        'delantero',
        'punta'
      ) ||
      exact('dc', 'st', 'cf')
    ) {
      return { x: 92, y: 50 };
    }

    return { x: 50, y: 50 };
  }

  // ==========================================
  // CÁLCULOS DE DIMENSIONES
  // ==========================================

  getDimensionAverage(
    evaluation: Evaluation,
    dimension: DimensionKey
  ): number | null {

    const dimensionData = evaluation[dimension];

    if (!dimensionData) return null;

    const values = Object.values(dimensionData)
      .filter((value): value is number =>
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 1 &&
        value <= 10
      );

    if (!values.length) return null;

    return values.reduce((sum, value) => sum + value, 0) /
      values.length;
  }

  getOverallAverage(evaluation: Evaluation): number | null {
    const averages = this.dimensions
      .map(dimension =>
        this.getDimensionAverage(
          evaluation,
          dimension.key
        )
      )
      .filter((value): value is number => value !== null);

    if (!averages.length) return null;

    return averages.reduce((sum, value) => sum + value, 0) /
      averages.length;
  }

  getTechnicalSkills(evaluation: Evaluation): {
    label: string;
    value: number | null;
  }[] {

    const technical = evaluation.technical;

    return [
      { label: 'Control', value: technical?.control ?? null },
      { label: 'Recepción', value: technical?.reception ?? null },
      { label: 'Pase', value: technical?.passing ?? null },
      { label: 'Regate', value: technical?.dribbling ?? null },
      { label: 'Definición', value: technical?.finishing ?? null },
      { label: 'Juego aéreo', value: technical?.aerialGame ?? null }
    ];
  }

  getDimensionSkills(
    evaluation: Evaluation,
    dimension: DimensionKey
  ): { label: string; value: number | null }[] {

    const labels: Record<string, string> = {
      speed: 'Velocidad',
      endurance: 'Resistencia',
      strength: 'Fuerza',
      agility: 'Agilidad',
      coordination: 'Coordinación',
      power: 'Potencia',
      positioning: 'Posicionamiento',
      vision: 'Visión de juego',
      decisions: 'Toma de decisiones',
      anticipation: 'Anticipación',
      movements: 'Movimientos',
      discipline: 'Disciplina',
      concentration: 'Concentración',
      attitude: 'Actitud',
      confidence: 'Confianza',
      communication: 'Comunicación',
      leadership: 'Liderazgo',
      teamwork: 'Trabajo en equipo'
    };

    const data = evaluation[dimension] as
      Record<string, number> | undefined;

    if (!data) return [];

    return Object.entries(data).map(([key, value]) => ({
      label: labels[key] || key,
      value: typeof value === 'number' ? value : null
    }));
  }

  // ==========================================
  // RADAR
  // ==========================================

  getRadarCoordinates(evaluation: Evaluation): {
    x: number;
    y: number;
  }[] {

    const values = this.dimensions.map(dimension =>
      this.getDimensionAverage(
        evaluation,
        dimension.key
      )
    );

    if (values.some(value => value === null)) {
      return [];
    }

    const center = 100;
    const radius = 75;
    const angles = [-90, -18, 54, 126, 198];

    return values.map((value, index) => {
      const angle = angles[index] * Math.PI / 180;
      const distance = radius * (value! / 10);

      return {
        x: center + Math.cos(angle) * distance,
        y: center + Math.sin(angle) * distance
      };
    });
  }

  getRadarPoints(evaluation: Evaluation): string {
    return this.getRadarCoordinates(evaluation)
      .map(point => `${point.x},${point.y}`)
      .join(' ');
  }

  // ==========================================
  // EVOLUCIÓN HISTÓRICA
  // ==========================================

  getEvolutionCoordinates(
    dimension: DimensionKey
  ): EvolutionPoint[] {

    const history = this.evolutionEvaluations;
    const total = history.length;

    if (total < 2) return [];

    const points: EvolutionPoint[] = [];

    history.forEach((evaluation, index) => {
      const score = this.getDimensionAverage(
        evaluation,
        dimension
      );

      if (score === null) return;

      const x = 45 + (index / (total - 1)) * 530;
      const y = 225 - ((score - 1) / 9) * 200;

      points.push({ x, y, score });
    });

    return points;
  }

  getEvolutionPoints(dimension: DimensionKey): string {
    return this.getEvolutionCoordinates(dimension)
      .map(point => `${point.x},${point.y}`)
      .join(' ');
  }

  getEvolutionDateLabel(index: number): string {
    const evaluation = this.evolutionEvaluations[index];

    if (!evaluation) return '';

    const date = this.getEvaluationDate(evaluation);

    if (!date) return 'Sin fecha';

    const parsed = new Date(date);

    if (isNaN(parsed.getTime())) return 'Sin fecha';

    return parsed.toLocaleDateString('es-EC', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  // ==========================================
  // FORMATO Y PORCENTAJES
  // ==========================================

  formatScore(value: number | null | undefined): string {
    return typeof value === 'number' &&
      Number.isFinite(value) &&
      value >= 1 &&
      value <= 10
        ? value.toFixed(1)
        : 'No disponible';
  }

  getProgressWidth(
    evaluation: Evaluation,
    dimension: DimensionKey
  ): string {

    const value = this.getDimensionAverage(
      evaluation,
      dimension
    );

    return value === null
      ? '0%'
      : `${value * 10}%`;
  }

  getSkillProgress(value: number | null): string {
    if (
      typeof value !== 'number' ||
      !Number.isFinite(value) ||
      value < 1 ||
      value > 10
    ) {
      return '0%';
    }

    return `${value * 10}%`;
  }

  getEvaluationDate(evaluation: Evaluation): string | Date {
    return evaluation.evaluationDate ||
      evaluation.createdAt ||
      '';
  }

  // ==========================================
  // MULTIMEDIA
  // ==========================================

  photoUrl(url?: string): string {
    if (!url) return '';

    const value = url.trim();

    if (/^https?:\/\//i.test(value)) {
      return value;
    }

    if (value.startsWith('//')) {
      return `${window.location.protocol}${value}`;
    }

    return `${this.apiOrigin}/${value.replace(/^\/+/, '')}`;
  }

  videoUrl(url?: string): string {
    return this.photoUrl(url);
  }

  // ==========================================
  // EDAD
  // ==========================================

  calculateAge(birthDate?: string): number | null {
    if (!birthDate) return null;

    const birth = new Date(birthDate);

    if (isNaN(birth.getTime())) return null;

    const today = new Date();

    if (birth > today) return null;

    let age = today.getFullYear() - birth.getFullYear();

    const monthDifference =
      today.getMonth() - birth.getMonth();

    if (
      monthDifference < 0 ||
      (
        monthDifference === 0 &&
        today.getDate() < birth.getDate()
      )
    ) {
      age--;
    }

    return age;
  }

  // ==========================================
  // ORIGEN DEL REGISTRO
  // ==========================================

  sourceLabel(source?: string): string {
    const labels: Record<string, string> = {
      online: 'Inscripción en línea',
      scout: 'Registro por ojeador',
      trial: 'Convocatoria o prueba'
    };

    return source
      ? labels[source] || source
      : 'No especificado';
  }

  // ==========================================
  // GUARDAR SEGUIMIENTO
  // ==========================================

  saveFollowup(): void {
    if (!this.player) return;

    const formData = new FormData();

    formData.append('status', this.newStatus);
    formData.append('notes', this.notes || '');

    Swal.fire({
      title: '¿Guardar seguimiento?',
      text: 'Se actualizará el estado y las observaciones del jugador.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, guardar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#287c54'
    }).then(result => {

      if (!result.isConfirmed || !this.player) return;

      this.service.update(this.player._id, formData).subscribe({
        next: (updated: Player) => {
          if (updated && updated._id) {
            this.player = updated;
            this.pitchPosition = this.getPitchPosition();
          } else if (this.player) {
            this.player.status = this.newStatus;
            this.player.notes = this.notes;
          }

          Swal.fire({
            icon: 'success',
            title: 'Actualizado',
            text: 'El seguimiento del jugador se guardó correctamente.',
            confirmButtonColor: '#287c54'
          });
        },

        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo guardar el seguimiento.'
          });
        }
      });

    });
  }

  // ==========================================
  // ELIMINAR JUGADOR
  // ==========================================

  remove(): void {
    if (!this.player) return;

    Swal.fire({
      title: '¿Eliminar jugador?',
      text: 'Esta acción eliminará el registro del jugador.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc3545'
    }).then(result => {

      if (!result.isConfirmed || !this.player) return;

      this.service.remove(this.player._id).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Jugador eliminado',
            text: 'El registro se eliminó correctamente.',
            confirmButtonColor: '#287c54'
          }).then(() => {
            this.router.navigate(['/jugadores']);
          });
        },

        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo eliminar el jugador.'
          });
        }
      });

    });
  }
}
