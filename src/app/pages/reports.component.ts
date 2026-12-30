
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlayerService } from '../core/player.service';
import { EvaluationService } from '../core/evaluation.service';
import { Player, Evaluation } from '../core/models';
import { jsPDF } from 'jspdf';

type CategoryKey = 'technical' | 'physical' | 'tactical' | 'mental';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <main class="reports-page">

      <header class="page-header">
        <div>
          <span class="eyebrow">CENTRO DE SCOUTING</span>
          <h1>Reportes individuales</h1>
          <p>Informes profesionales de rendimiento y seguimiento deportivo.</p>
        </div>

        <div class="header-icon">
          <i class="bi bi-file-earmark-pdf"></i>
        </div>
      </header>

      <!-- SELECTOR DEL JUGADOR -->
      <section class="panel selector-panel">
        <div class="panel-title">
          <div class="title-icon">
            <i class="bi bi-person-search"></i>
          </div>

          <div>
            <h2>Seleccionar jugador</h2>
            <p>Elige un talento para consultar sus evaluaciones y generar su informe.</p>
          </div>
        </div>

        <div class="selector-row">
          <div class="field">
            <label for="playerSelect">Jugador</label>

            <select
              id="playerSelect"
              class="form-select"
              [value]="selectedPlayerId"
              (change)="onPlayerChange($any($event.target).value)"
              [disabled]="loadingPlayers">

              <option value="">Selecciona un jugador...</option>

              <option
                *ngFor="let player of players"
                [value]="player._id">
                {{ player.firstName }} {{ player.lastName }}
                — {{ player.position }}
              </option>
            </select>
          </div>

          <button
            type="button"
            class="btn-secondary"
            (click)="loadPlayers()"
            [disabled]="loadingPlayers">
            <i class="bi bi-arrow-clockwise"></i>
            Actualizar
          </button>
        </div>

        <p class="message" *ngIf="loadingPlayers">
          Cargando jugadores...
        </p>

        <p class="message error" *ngIf="playerError">
          {{ playerError }}
        </p>

        <p class="message" *ngIf="!loadingPlayers && !playerError && players.length === 0">
          No hay jugadores registrados para generar reportes.
        </p>
      </section>

      <!-- ESTADO DE CARGA -->
      <section class="panel message-panel" *ngIf="loadingEvaluations">
        <i class="bi bi-arrow-repeat spin-icon"></i>
        Consultando evaluaciones e historial...
      </section>

      <section class="panel message-panel error" *ngIf="evaluationError">
        {{ evaluationError }}
      </section>

      <!-- REPORTE DEL JUGADOR -->
      <ng-container *ngIf="selectedPlayer as player">

        <!-- PERFIL -->
        <section class="profile-card">
          <div class="profile-main">
            <div class="avatar">
              <img
                *ngIf="player.photo"
                [src]="photoUrl(player.photo)"
                [alt]="player.firstName + ' ' + player.lastName">

              <i
                *ngIf="!player.photo"
                class="bi bi-person-fill">
              </i>
            </div>

            <div class="profile-info">
              <span class="eyebrow light">INFORME DE SCOUTING</span>

              <h2>{{ player.firstName }} {{ player.lastName }}</h2>

              <p>
                {{ player.position || 'Posición no registrada' }}
                <span class="dot">•</span>
                {{ player.currentClub || 'Sin club registrado' }}
              </p>

              <div class="profile-tags">
                <span>{{ player.category || 'Categoría no registrada' }}</span>
                <span>{{ player.status || 'Registrado' }}</span>
              </div>
            </div>
          </div>

          <div class="profile-actions">
            <button
              type="button"
              class="btn-pdf"
              (click)="generatePdf()"
              [disabled]="loadingEvaluations || evaluations.length === 0">
              <i class="bi bi-file-earmark-pdf"></i>
              Descargar informe PDF
            </button>

            <span class="pdf-hint">
              <i class="bi bi-shield-check"></i>
              Informe basado en evaluaciones registradas
            </span>
          </div>
        </section>

        <!-- DATOS DEL JUGADOR -->
        <section class="panel">
          <div class="section-heading">
            <div>
              <h2>Ficha del jugador</h2>
              <p>Información personal y deportiva registrada.</p>
            </div>
            <i class="bi bi-person-vcard section-icon"></i>
          </div>

          <div class="data-grid">
            <div class="data-item">
              <span>Edad</span>
              <strong>{{ getAge(player.birthDate) }}</strong>
            </div>

            <div class="data-item">
              <span>Nacionalidad</span>
              <strong>{{ player.nationality || 'No registrada' }}</strong>
            </div>

            <div class="data-item">
              <span>Posición</span>
              <strong>{{ player.position || 'No registrada' }}</strong>
            </div>

            <div class="data-item">
              <span>Pie dominante</span>
              <strong>{{ player.dominantFoot || 'No registrado' }}</strong>
            </div>

            <div class="data-item">
              <span>Estatura</span>
              <strong>{{ player.heightCm ? player.heightCm + ' cm' : 'No registrada' }}</strong>
            </div>

            <div class="data-item">
              <span>Peso</span>
              <strong>{{ player.weightKg ? player.weightKg + ' kg' : 'No registrado' }}</strong>
            </div>

            <div class="data-item">
              <span>Experiencia</span>
              <strong>
                {{ player.experienceYears != null
                  ? player.experienceYears + ' años'
                  : 'No registrada' }}
              </strong>
            </div>

            <div class="data-item">
              <span>Fecha de registro</span>
              <strong>
                {{ player.createdAt ? (player.createdAt | date:'dd/MM/yyyy') : 'No disponible' }}
              </strong>
            </div>
          </div>
        </section>

        <!-- SIN EVALUACIONES -->
        <section class="panel empty-state"
          *ngIf="!loadingEvaluations && !evaluationError && evaluations.length === 0">

          <i class="bi bi-clipboard2-x"></i>
          <h3>Este jugador aún no tiene evaluaciones</h3>
          <p>
            Registra una evaluación en el módulo Evaluaciones para generar
            el informe con puntuaciones, gráficos y observaciones.
          </p>
        </section>

        <!-- RESUMEN DEL RENDIMIENTO -->
        <ng-container *ngIf="evaluations.length > 0">

          <section class="summary-grid">
            <article class="summary-card highlight">
              <span>Promedio general</span>
              <strong>{{ averageOverall(latestEvaluation) | number:'1.1-2' }}<small>/10</small></strong>
              <div class="summary-foot">
                Evaluación más reciente
              </div>
            </article>

            <article class="summary-card">
              <span>Evaluaciones registradas</span>
              <strong>{{ evaluations.length }}</strong>
              <div class="summary-foot">Historial disponible</div>
            </article>

            <article class="summary-card">
              <span>Última evaluación</span>
              <strong class="date-value">
                {{ latestEvaluation?.createdAt
                  ? (latestEvaluation?.createdAt | date:'dd/MM/yyyy')
                  : 'Sin fecha' }}
              </strong>
              <div class="summary-foot">Registro más reciente</div>
            </article>
          </section>

          <!-- GRÁFICO POR CATEGORÍAS -->
          <section class="panel">
            <div class="section-heading">
              <div>
                <h2>Rendimiento por área</h2>
                <p>Resultados de la última evaluación registrada, en escala de 1 a 10.</p>
              </div>
              <i class="bi bi-bar-chart-line section-icon"></i>
            </div>

            <div class="category-chart">
              <div class="category-row" *ngFor="let category of categories">
                <div class="category-label">
                  <span>{{ category.label }}</span>
                  <strong>
                    {{ categoryAverage(latestEvaluation, category.key) | number:'1.1-2' }}/10
                  </strong>
                </div>

                <div class="bar-track">
                  <div
                    class="bar-fill"
                    [class.technical-bar]="category.key === 'technical'"
                    [class.physical-bar]="category.key === 'physical'"
                    [class.tactical-bar]="category.key === 'tactical'"
                    [class.mental-bar]="category.key === 'mental'"
                    [style.width.%]="categoryAverage(latestEvaluation, category.key) * 10">
                  </div>
                </div>
              </div>
            </div>

            <p class="chart-note">
              <i class="bi bi-info-circle"></i>
              El promedio general se calcula con los 14 indicadores de la evaluación más reciente.
            </p>
          </section>

          <!-- DETALLE DE PUNTUACIONES -->
          <section class="panel">
            <div class="section-heading">
              <div>
                <h2>Detalle de puntuaciones</h2>
                <p>Indicadores individuales de la última evaluación.</p>
              </div>
              <span class="date-chip">
                {{ latestEvaluation?.createdAt
                  ? (latestEvaluation?.createdAt | date:'dd/MM/yyyy')
                  : 'Sin fecha' }}
              </span>
            </div>

            <div class="scores-grid">
              <div class="score-group">
                <h3><i class="bi bi-dribbble"></i> Técnica</h3>
                <div class="score-item" *ngFor="let item of scoreItems('technical')">
                  <span>{{ item.label }}</span>
                  <strong>{{ item.score | number:'1.0-1' }}/10</strong>
                </div>
              </div>

              <div class="score-group">
                <h3><i class="bi bi-lightning-charge"></i> Física</h3>
                <div class="score-item" *ngFor="let item of scoreItems('physical')">
                  <span>{{ item.label }}</span>
                  <strong>{{ item.score | number:'1.0-1' }}/10</strong>
                </div>
              </div>

              <div class="score-group">
                <h3><i class="bi bi-diagram-3"></i> Táctica</h3>
                <div class="score-item" *ngFor="let item of scoreItems('tactical')">
                  <span>{{ item.label }}</span>
                  <strong>{{ item.score | number:'1.0-1' }}/10</strong>
                </div>
              </div>

              <div class="score-group">
                <h3><i class="bi bi-bullseye"></i> Mental</h3>
                <div class="score-item" *ngFor="let item of scoreItems('mental')">
                  <span>{{ item.label }}</span>
                  <strong>{{ item.score | number:'1.0-1' }}/10</strong>
                </div>
              </div>
            </div>
          </section>

          <!-- OBSERVACIONES Y RECOMENDACIÓN -->
          <section class="panel">
            <div class="section-heading">
              <div>
                <h2>Observaciones y recomendación</h2>
                <p>Conclusiones registradas por el evaluador.</p>
              </div>
              <i class="bi bi-journal-text section-icon"></i>
            </div>

            <div class="recommendation-box">
              <span>Recomendación más reciente</span>
              <strong>{{ latestEvaluation?.recommendation || 'Sin recomendación' }}</strong>
            </div>

            <div class="observations">
              <h3>Comentarios del evaluador</h3>
              <p *ngIf="latestEvaluation?.comments; else noComments">
                {{ latestEvaluation?.comments }}
              </p>

              <ng-template #noComments>
                <p class="muted">No se registraron comentarios en esta evaluación.</p>
              </ng-template>
            </div>

            <div class="observations" *ngIf="player.notes">
              <h3>Notas de seguimiento del jugador</h3>
              <p>{{ player.notes }}</p>
            </div>
          </section>

          <!-- HISTORIAL -->
          <section class="panel">
            <div class="section-heading">
              <div>
                <h2>Historial de evaluaciones</h2>
                <p>Consulta las evaluaciones anteriores y su evolución.</p>
              </div>

              <span class="count-chip">{{ evaluations.length }} registros</span>
            </div>

            <div class="history-list">
              <article class="history-item" *ngFor="let evaluation of evaluations; let i = index">
                <div class="history-marker">{{ evaluations.length - i }}</div>

                <div class="history-content">
                  <div class="history-header">
                    <div>
                      <strong>{{ i === 0 ? 'Evaluación más reciente' : 'Evaluación anterior' }}</strong>
                      <span class="history-date">
                        {{ evaluation.createdAt
                          ? (evaluation.createdAt | date:'dd/MM/yyyy HH:mm')
                          : 'Fecha no disponible' }}
                      </span>
                    </div>

                    <span class="history-average">
                      {{ averageOverall(evaluation) | number:'1.1-2' }}/10
                    </span>
                  </div>

                  <div class="history-categories">
                    <span>Técnica: {{ categoryAverage(evaluation, 'technical') | number:'1.1-1' }}</span>
                    <span>Física: {{ categoryAverage(evaluation, 'physical') | number:'1.1-1' }}</span>
                    <span>Táctica: {{ categoryAverage(evaluation, 'tactical') | number:'1.1-1' }}</span>
                    <span>Mental: {{ categoryAverage(evaluation, 'mental') | number:'1.1-1' }}</span>
                  </div>

                  <p class="history-recommendation">
                    Recomendación: {{ evaluation.recommendation || 'Sin recomendación' }}
                  </p>

                  <p class="history-comment" *ngIf="evaluation.comments">
                    {{ evaluation.comments }}
                  </p>
                </div>
              </article>
            </div>
          </section>

        </ng-container>
      </ng-container>
    </main>
  `,
  styles: [`
    :host {
      display: block;
      color: #17231e;
      min-width: 0;
    }

    .reports-page {
      padding: 10px;
      max-width: 1450px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      margin-bottom: 25px;
    }

    .eyebrow {
      display: block;
      color: #287c54;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1.5px;
    }

    h1 {
      font-size: clamp(25px, 3vw, 32px);
      font-weight: 800;
      margin: 8px 0;
    }

    .page-header p,
    .panel-title p,
    .section-heading p {
      color: #7d8982;
      margin: 0;
      font-size: 13px;
    }

    .header-icon {
      flex-shrink: 0;
      background: #153d2d;
      color: white;
      border-radius: 14px;
      padding: 18px;
      font-size: 25px;
    }

    .panel {
      background: white;
      border: 1px solid #e8ede9;
      border-radius: 15px;
      padding: 22px;
      margin-bottom: 18px;
      min-width: 0;
    }

    .panel-title {
      display: flex;
      align-items: center;
      gap: 13px;
      margin-bottom: 20px;
    }

    .panel-title h2,
    .section-heading h2 {
      font-size: 17px;
      font-weight: 800;
      margin: 0 0 7px;
    }

    .title-icon {
      display: grid;
      place-items: center;
      flex-shrink: 0;
      width: 43px;
      height: 43px;
      background: #e7f5ec;
      color: #287c54;
      border-radius: 12px;
      font-size: 21px;
    }

    .selector-row {
      display: flex;
      align-items: end;
      gap: 12px;
    }

    .field {
      flex: 1;
      min-width: 0;
    }

    .field label {
      display: block;
      font-size: 12px;
      font-weight: 700;
      color: #627168;
      margin-bottom: 7px;
    }

    .form-select {
      min-height: 43px;
      border-color: #dfe7e1;
      font-size: 13px;
    }

    .btn-secondary,
    .btn-pdf {
      min-height: 43px;
      display: inline-flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
      padding: 10px 16px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: opacity .2s ease;
    }

    .btn-secondary {
      background: #f1f5f2;
      color: #254a36;
      border: 1px solid #dfe7e1;
    }

    .btn-pdf {
      background: #ffffff;
      color: #153d2d;
      border: 1px solid rgba(255,255,255,.7);
    }

    button:disabled {
      opacity: .55;
      cursor: not-allowed;
    }

    .message {
      font-size: 13px;
      color: #7d8982;
      margin: 15px 0 0;
    }

    .error {
      color: #b42318;
    }

    .message-panel {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #627168;
      font-size: 13px;
    }

    .spin-icon {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .profile-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 24px;
      padding: 25px;
      margin-bottom: 18px;
      border-radius: 15px;
      background: linear-gradient(120deg, #153d2d, #246545);
      color: white;
    }

    .profile-main {
      display: flex;
      align-items: center;
      gap: 18px;
      min-width: 0;
    }

    .avatar {
      width: 88px;
      height: 88px;
      flex-shrink: 0;
      border-radius: 15px;
      display: grid;
      place-items: center;
      background: rgba(255,255,255,.12);
      overflow: hidden;
      font-size: 44px;
    }

    .avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .eyebrow.light {
      color: #b9e8c9;
    }

    .profile-info h2 {
      font-size: 24px;
      font-weight: 800;
      margin: 8px 0;
      overflow-wrap: anywhere;
    }

    .profile-info p {
      color: #d9e9df;
      font-size: 13px;
      margin: 0 0 12px;
    }

    .dot {
      padding: 0 5px;
    }

    .profile-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
    }

    .profile-tags span {
      padding: 5px 9px;
      border-radius: 20px;
      background: rgba(255,255,255,.12);
      color: #f3fff6;
      font-size: 11px;
    }

    .profile-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 9px;
    }

    .pdf-hint {
      font-size: 10px;
      color: #d4e8dc;
    }

    .section-heading {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 14px;
      margin-bottom: 20px;
    }

    .section-icon {
      color: #287c54;
      font-size: 23px;
    }

    .data-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 22px 18px;
    }

    .data-item {
      min-width: 0;
    }

    .data-item span {
      display: block;
      color: #849087;
      font-size: 11px;
      font-weight: 600;
      margin-bottom: 6px;
    }

    .data-item strong {
      font-size: 13px;
      overflow-wrap: anywhere;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 18px;
    }

    .summary-card {
      background: white;
      border: 1px solid #e8ede9;
      border-radius: 14px;
      padding: 20px;
      min-width: 0;
    }

    .summary-card.highlight {
      background: #e9f5ed;
      border-color: #cfe7d6;
    }

    .summary-card > span {
      display: block;
      color: #708077;
      font-size: 12px;
    }

    .summary-card > strong {
      display: block;
      font-size: 31px;
      margin: 9px 0 6px;
      overflow-wrap: anywhere;
    }

    .summary-card small {
      color: #75867a;
      font-size: 13px;
      margin-left: 4px;
    }

    .summary-card .date-value {
      font-size: 22px;
    }

    .summary-foot {
      color: #87938b;
      font-size: 11px;
    }

    .category-chart {
      display: grid;
      gap: 20px;
    }

    .category-row {
      display: grid;
      gap: 9px;
    }

    .category-label {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-size: 13px;
    }

    .category-label strong {
      color: #287c54;
      white-space: nowrap;
    }

    .bar-track {
      width: 100%;
      height: 11px;
      background: #edf1ee;
      border-radius: 20px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      min-width: 0;
      border-radius: 20px;
      transition: width .3s ease;
    }

    .technical-bar { background: #287c54; }
    .physical-bar { background: #2d80b5; }
    .tactical-bar { background: #8b6cc1; }
    .mental-bar { background: #d19a32; }

    .chart-note {
      display: flex;
      align-items: flex-start;
      gap: 7px;
      color: #87938b;
      font-size: 11px;
      margin: 20px 0 0;
    }

    .scores-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .score-group {
      padding: 17px;
      border: 1px solid #e8ede9;
      border-radius: 12px;
      min-width: 0;
    }

    .score-group h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 800;
      margin: 0 0 14px;
      color: #287c54;
    }

    .score-item {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 9px 0;
      border-bottom: 1px solid #edf1ee;
      font-size: 12px;
    }

    .score-item:last-child {
      border-bottom: 0;
    }

    .score-item strong {
      color: #287c54;
      white-space: nowrap;
    }

    .date-chip,
    .count-chip {
      padding: 6px 10px;
      background: #e7f5ec;
      color: #287c54;
      border-radius: 20px;
      font-size: 11px;
      white-space: nowrap;
    }

    .recommendation-box {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      padding: 15px;
      border-radius: 10px;
      background: #e9f5ed;
      color: #24573a;
      margin-bottom: 20px;
    }

    .recommendation-box span {
      font-size: 12px;
    }

    .recommendation-box strong {
      font-size: 14px;
    }

    .observations {
      margin-top: 15px;
    }

    .observations h3 {
      font-size: 13px;
      font-weight: 800;
      margin-bottom: 9px;
    }

    .observations p {
      font-size: 13px;
      line-height: 1.7;
      color: #526158;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .observations .muted {
      color: #87938b;
    }

    .history-list {
      display: grid;
      gap: 0;
    }

    .history-item {
      display: flex;
      gap: 14px;
      padding: 18px 0;
      border-bottom: 1px solid #edf1ee;
    }

    .history-item:last-child {
      border-bottom: 0;
      padding-bottom: 0;
    }

    .history-marker {
      width: 31px;
      height: 31px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      background: #e7f5ec;
      color: #287c54;
      font-size: 12px;
      font-weight: 800;
      border-radius: 50%;
    }

    .history-content {
      flex: 1;
      min-width: 0;
    }

    .history-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
    }

    .history-header strong {
      display: block;
      font-size: 13px;
    }

    .history-date {
      display: block;
      color: #87938b;
      font-size: 11px;
      margin-top: 5px;
    }

    .history-average {
      color: #287c54;
      font-size: 14px;
      font-weight: 800;
      white-space: nowrap;
    }

    .history-categories {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      margin: 12px 0;
    }

    .history-categories span {
      padding: 5px 8px;
      border: 1px solid #e8ede9;
      border-radius: 7px;
      color: #536158;
      font-size: 10px;
    }

    .history-recommendation {
      color: #287c54;
      font-size: 11px;
      font-weight: 700;
      margin: 8px 0;
    }

    .history-comment {
      font-size: 12px;
      line-height: 1.6;
      color: #627168;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      margin: 8px 0 0;
    }

    .empty-state {
      text-align: center;
      padding: 40px 22px;
    }

    .empty-state > i {
      font-size: 38px;
      color: #8b9a90;
    }

    .empty-state h3 {
      margin: 15px 0 8px;
      font-size: 17px;
    }

    .empty-state p {
      max-width: 520px;
      margin: 0 auto;
      color: #7d8982;
      font-size: 13px;
      line-height: 1.7;
    }

    @media (max-width: 900px) {
      .data-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .profile-card {
        align-items: flex-start;
      }

      .profile-actions {
        width: 100%;
      }
    }

    @media (max-width: 600px) {
      .reports-page {
        padding: 4px;
      }

      .panel {
        padding: 16px;
      }

      .page-header {
        align-items: flex-start;
      }

      .header-icon {
        padding: 12px;
        font-size: 20px;
      }

      .selector-row {
        align-items: stretch;
        flex-direction: column;
      }

      .profile-card {
        padding: 18px;
      }

      .profile-main {
        align-items: flex-start;
        gap: 12px;
      }

      .avatar {
        width: 65px;
        height: 65px;
        font-size: 32px;
      }

      .profile-info h2 {
        font-size: 19px;
      }

      .summary-grid {
        grid-template-columns: 1fr;
      }

      .scores-grid {
        grid-template-columns: 1fr;
      }

      .data-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 18px 12px;
      }

      .section-heading {
        align-items: flex-start;
      }

      .history-header {
        flex-wrap: wrap;
      }
    }
  `]
})
export class ReportsComponent implements OnInit {
  private playerService = inject(PlayerService);
  private evaluationService = inject(EvaluationService);

  players: Player[] = [];
  evaluations: Evaluation[] = [];

  selectedPlayerId = '';

  loadingPlayers = false;
  loadingEvaluations = false;

  playerError = '';
  evaluationError = '';

  readonly categories: { key: CategoryKey; label: string }[] = [
    { key: 'technical', label: 'Rendimiento técnico' },
    { key: 'physical', label: 'Rendimiento físico' },
    { key: 'tactical', label: 'Rendimiento táctico' },
    { key: 'mental', label: 'Rendimiento mental' }
  ];

  private readonly scoreLabels: Record<CategoryKey, Record<string, string>> = {
    technical: {
      control: 'Control del balón',
      passing: 'Pases',
      dribbling: 'Regate',
      finishing: 'Finalización'
    },
    physical: {
      speed: 'Velocidad',
      endurance: 'Resistencia',
      strength: 'Fuerza',
      agility: 'Agilidad'
    },
    tactical: {
      positioning: 'Posicionamiento',
      vision: 'Visión de juego',
      decisions: 'Toma de decisiones'
    },
    mental: {
      discipline: 'Disciplina',
      concentration: 'Concentración',
      attitude: 'Actitud'
    }
  };

  get selectedPlayer(): Player | undefined {
    return this.players.find(player => player._id === this.selectedPlayerId);
  }

  get latestEvaluation(): Evaluation | undefined {
    return this.evaluations[0];
  }

  ngOnInit(): void {
    this.loadPlayers();
  }

  loadPlayers(): void {
    this.loadingPlayers = true;
    this.playerError = '';

    this.playerService.list().subscribe({
      next: (data: Player[]) => {
        this.players = Array.isArray(data) ? data : [];
        this.loadingPlayers = false;

        if (
          this.selectedPlayerId &&
          !this.players.some(p => p._id === this.selectedPlayerId)
        ) {
          this.selectedPlayerId = '';
          this.evaluations = [];
        }
      },
      error: (err: any) => {
        console.error('Error cargando jugadores:', err);
        this.playerError =
          err?.error?.message ||
          'No se pudo cargar la lista de jugadores. Verifica que el servidor esté funcionando.';
        this.loadingPlayers = false;
      }
    });
  }

  onPlayerChange(playerId: string): void {
    this.selectedPlayerId = playerId;
    this.evaluations = [];
    this.evaluationError = '';

    if (!playerId) {
      this.loadingEvaluations = false;
      return;
    }

    this.loadEvaluations(playerId);
  }

  loadEvaluations(playerId: string): void {
    this.loadingEvaluations = true;
    this.evaluationError = '';

    this.evaluationService.getByPlayer(playerId).subscribe({
      next: (data: Evaluation[]) => {
        this.evaluations = (Array.isArray(data) ? data : [])
          .slice()
          .sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return dateB - dateA;
          });

        this.loadingEvaluations = false;
      },
      error: (err: any) => {
        console.error('Error cargando evaluaciones:', err);
        this.evaluationError =
          err?.error?.message ||
          'No se pudieron consultar las evaluaciones de este jugador.';
        this.loadingEvaluations = false;
        this.evaluations = [];
      }
    });
  }

  getAge(birthDate?: string): string {
    if (!birthDate) return 'No registrada';

    const birth = new Date(birthDate);
    if (Number.isNaN(birth.getTime())) return 'No registrada';

    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();

    if (
      today.getMonth() < birth.getMonth() ||
      (
        today.getMonth() === birth.getMonth() &&
        today.getDate() < birth.getDate()
      )
    ) {
      age--;
    }

    return age >= 0 ? `${age} años` : 'No válida';
  }

  photoUrl(url?: string): string {
    if (!url) return '';

    if (/^https?:\/\//i.test(url)) return url;

    return `http://localhost:3000${url.startsWith('/') ? '' : '/'}${url}`;
  }

  private scoresFor(
    evaluation: Evaluation | undefined,
    category: CategoryKey
  ): Record<string, number> {
    if (!evaluation) return {};

    const scores = evaluation[category] as unknown as Record<string, number> | undefined;

    return scores || {};
  }

  scoreItems(category: CategoryKey): { label: string; score: number }[] {
    const scores = this.scoresFor(this.latestEvaluation, category);

    return Object.entries(this.scoreLabels[category]).map(([key, label]) => ({
      label,
      score: this.validScore(scores[key])
    }));
  }

  categoryAverage(
    evaluation: Evaluation | undefined,
    category: CategoryKey
  ): number {
    const scores = this.scoresFor(evaluation, category);
    const values = Object.keys(this.scoreLabels[category])
      .map(key => Number(scores[key]))
      .filter(value => Number.isFinite(value) && value >= 1 && value <= 10);

    if (!values.length) return 0;

    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  averageOverall(evaluation: Evaluation | undefined): number {
    if (!evaluation) return 0;

    const values: number[] = [];

    this.categories.forEach(category => {
      const scores = this.scoresFor(evaluation, category.key);

      Object.keys(this.scoreLabels[category.key]).forEach(key => {
        const value = Number(scores[key]);

        if (Number.isFinite(value) && value >= 1 && value <= 10) {
          values.push(value);
        }
      });
    });

    if (!values.length) return 0;

    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  private validScore(value: unknown): number {
    const score = Number(value);

    return Number.isFinite(score) && score >= 1 && score <= 10
      ? score
      : 0;
  }

  generatePdf(): void {
    const player = this.selectedPlayer;

    if (!player || !this.evaluations.length) {
      this.evaluationError =
        'Selecciona un jugador que tenga al menos una evaluación registrada.';
      return;
    }

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 17;
    const contentWidth = pageWidth - margin * 2;

    let y = 0;
    let pageNumber = 1;

    const darkGreen: [number, number, number] = [21, 61, 45];
    const green: [number, number, number] = [40, 124, 84];
    const muted: [number, number, number] = [105, 120, 111];
    const paleGreen: [number, number, number] = [232, 245, 236];
    const lightGray: [number, number, number] = [238, 242, 239];

    const addFooter = (): void => {
      doc.setDrawColor(220, 228, 222);
      doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...muted);

      doc.text('FUTBOL SCOUT | Informe confidencial de scouting', margin, pageHeight - 9);
      doc.text(`Página ${pageNumber}`, pageWidth - margin, pageHeight - 9, {
        align: 'right'
      });
    };

    const newPage = (): void => {
      addFooter();
      doc.addPage();
      pageNumber++;
      y = 22;
    };

    const ensureSpace = (needed: number): void => {
      if (y + needed > pageHeight - 22) {
        newPage();
      }
    };

    const section = (title: string): void => {
      ensureSpace(14);

      doc.setFillColor(...paleGreen);
      doc.roundedRect(margin, y, contentWidth, 9, 1.5, 1.5, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(...darkGreen);
      doc.text(title, margin + 3, y + 6);

      y += 14;
    };

    const writeWrapped = (
      text: string,
      fontSize = 9,
      color: [number, number, number] = [45, 57, 49]
    ): void => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(fontSize);
      doc.setTextColor(...color);

      const lines = doc.splitTextToSize(text || 'No registrado', contentWidth);
      const lineHeight = fontSize * 0.45 + 1.5;

      lines.forEach((line: string) => {
        ensureSpace(lineHeight);
        doc.text(line, margin, y);
        y += lineHeight;
      });

      y += 1.5;
    };

    const labelValue = (label: string, value: string): void => {
      ensureSpace(7);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...muted);
      doc.text(label, margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(35, 48, 40);
      doc.text(value || 'No registrado', margin + 44, y);

      y += 6.5;
    };

    const drawBar = (
      label: string,
      value: number,
      x: number,
      barY: number,
      width: number
    ): void => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(45, 57, 49);
      doc.text(label, x, barY);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...green);
      doc.text(`${value.toFixed(1)}/10`, x + width, barY, { align: 'right' });

      const trackY = barY + 2.5;
      doc.setFillColor(...lightGray);
      doc.roundedRect(x, trackY, width, 3.2, 1, 1, 'F');

      const barWidth = Math.max(0, Math.min(width, width * value / 10));

      if (barWidth > 0) {
        doc.setFillColor(...green);
        doc.roundedRect(x, trackY, barWidth, 3.2, 1, 1, 'F');
      }
    };

    // PORTADA Y CABECERA
    doc.setFillColor(...darkGreen);
    doc.rect(0, 0, pageWidth, 51, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(19);
    doc.text('FUTBOL SCOUT', margin, 19);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('INFORME INDIVIDUAL DE RENDIMIENTO', margin, 28);

    doc.setFontSize(8);
    doc.setTextColor(220, 239, 226);
    doc.text(
      `Generado: ${new Date().toLocaleDateString('es-EC')}`,
      margin,
      39
    );

    y = 62;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(...darkGreen);

    const fullName = `${player.firstName} ${player.lastName}`;
    const nameLines = doc.splitTextToSize(fullName, contentWidth);
    doc.text(nameLines, margin, y);
    y += nameLines.length * 8 + 2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...muted);
    doc.text(
      `${player.position || 'Posición no registrada'} | ${player.currentClub || 'Sin club registrado'}`,
      margin,
      y
    );
    y += 10;

    // DATOS PERSONALES Y DEPORTIVOS
    section('1. FICHA DEL JUGADOR');

    labelValue('Edad:', this.getAge(player.birthDate));
    labelValue('Nacionalidad:', player.nationality || 'No registrada');
    labelValue('Categoría:', player.category || 'No registrada');
    labelValue('Pie dominante:', player.dominantFoot || 'No registrado');
    labelValue('Estatura:', player.heightCm ? `${player.heightCm} cm` : 'No registrada');
    labelValue('Peso:', player.weightKg ? `${player.weightKg} kg` : 'No registrado');
    labelValue(
      'Experiencia:',
      player.experienceYears != null ? `${player.experienceYears} años` : 'No registrada'
    );
    labelValue('Estado:', player.status || 'Registrado');
    labelValue(
      'Fecha de registro:',
      player.createdAt ? new Date(player.createdAt).toLocaleDateString('es-EC') : 'No disponible'
    );

    y += 3;

    // RESUMEN DE LA ÚLTIMA EVALUACIÓN
    const latest = this.evaluations[0];

    section('2. RESUMEN DEL RENDIMIENTO');

    const overall = this.averageOverall(latest);

    doc.setFillColor(...paleGreen);
    doc.roundedRect(margin, y, contentWidth, 20, 2, 2, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...muted);
    doc.text('PROMEDIO GENERAL', margin + 4, y + 7);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(19);
    doc.setTextColor(...darkGreen);
    doc.text(`${overall.toFixed(2)} / 10`, margin + 4, y + 15);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...muted);
    doc.text(
      `Evaluaciones registradas: ${this.evaluations.length}`,
      pageWidth - margin - 4,
      y + 11,
      { align: 'right' }
    );

    y += 27;

    // GRÁFICO POR ÁREAS
    section('3. GRÁFICO POR ÁREAS');

    const halfWidth = (contentWidth - 10) / 2;

    this.categories.forEach((category, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = margin + col * (halfWidth + 10);
      const barY = y + row * 17;
      drawBar(
        category.label.replace('Rendimiento ', ''),
        this.categoryAverage(latest, category.key),
        x,
        barY,
        halfWidth
      );
    });

    y += 40;

    // DETALLE DE INDICADORES
    section('4. DETALLE DE PUNTUACIONES');

    this.categories.forEach(category => {
      ensureSpace(10);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...green);
      doc.text(category.label, margin, y);
      y += 7;

      const scores = this.scoresFor(latest, category.key);

      Object.entries(this.scoreLabels[category.key]).forEach(([key, label]) => {
        const value = this.validScore(scores[key]);

        ensureSpace(7);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(45, 57, 49);
        doc.text(label, margin + 3, y);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...green);
        doc.text(`${value}/10`, pageWidth - margin - 3, y, { align: 'right' });

        y += 6;
      });

      y += 3;
    });

    // OBSERVACIONES
    section('5. OBSERVACIONES Y RECOMENDACIÓN');

    labelValue('Recomendación:', latest.recommendation || 'Sin recomendación');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...darkGreen);
    doc.text('Comentarios del evaluador:', margin, y);
    y += 6;

    writeWrapped(latest.comments || 'No se registraron comentarios en esta evaluación.');

    if (player.notes) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...darkGreen);
      doc.text('Notas de seguimiento:', margin, y);
      y += 6;

      writeWrapped(player.notes);
    }

    // HISTORIAL COMPLETO
    section('6. HISTORIAL DE EVALUACIONES');

    this.evaluations.forEach((evaluation, index) => {
      ensureSpace(32);

      const date = evaluation.createdAt
        ? new Date(evaluation.createdAt).toLocaleString('es-EC')
        : 'Fecha no disponible';

      doc.setDrawColor(220, 228, 222);
      doc.roundedRect(margin, y - 3, contentWidth, 26, 1.5, 1.5, 'S');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...darkGreen);
      doc.text(`Evaluación ${index + 1}`, margin + 3, y + 3);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...muted);
      doc.text(date, margin + 3, y + 9);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...green);
      doc.text(
        `${this.averageOverall(evaluation).toFixed(2)}/10`,
        pageWidth - margin - 3,
        y + 4,
        { align: 'right' }
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(45, 57, 49);

      const categorySummary = this.categories.map(category =>
        `${category.label.replace('Rendimiento ', '')}: ${this.categoryAverage(evaluation, category.key).toFixed(1)}`
      ).join(' | ');

      const summaryLines = doc.splitTextToSize(categorySummary, contentWidth - 6);
      doc.text(summaryLines, margin + 3, y + 15);

      y += 30;

      const recommendationText =
        `Recomendación: ${evaluation.recommendation || 'Sin recomendación'}`;

      writeWrapped(recommendationText, 8, muted);

      if (evaluation.comments) {
        writeWrapped(`Observaciones: ${evaluation.comments}`, 8, [65, 78, 69]);
      }

      y += 2;
    });

    // CIERRE
    ensureSpace(18);

    doc.setDrawColor(220, 228, 222);
    doc.line(margin, y, pageWidth - margin, y);
    y += 7;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(...muted);

    writeWrapped(
      'Este informe se genera a partir de los datos y evaluaciones registrados en Fútbol Scout. Las puntuaciones reflejan las observaciones consignadas por los evaluadores y no constituyen por sí solas una garantía de rendimiento futuro.',
      8,
      muted
    );

    addFooter();

    const safeName = `${player.firstName}_${player.lastName}`
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_');

    doc.save(`FutbolScout_Informe_${safeName}.pdf`);
  }
}
