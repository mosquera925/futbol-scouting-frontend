
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

import { PlayerService } from '../core/player.service';
import { EvaluationService } from '../core/evaluation.service';
import { Player, Evaluation } from '../core/models';

@Component({
  selector: 'app-evaluations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="evaluation-page">

      <header class="page-header">
        <div>
          <span class="eyebrow">CENTRO DE SCOUTING</span>
          <h1>Evaluaciones de jugadores</h1>
          <p>Registra, consulta y compara el rendimiento de los talentos.</p>
        </div>
        <div class="header-icon">★</div>
      </header>

      <section class="summary">
        <article class="summary-card">
          <span>Talentos disponibles</span>
          <strong>{{ players.length }}</strong>
        </article>

        <article class="summary-card">
          <span>Evaluaciones del jugador</span>
          <strong>{{ evaluations.length }}</strong>
        </article>
      </section>

      <section class="panel">
        <h2>Seleccionar jugador</h2>

        <select
          class="form-control"
          [(ngModel)]="selectedPlayerId"
          (ngModelChange)="onPlayerChange()">

          <option value="">Selecciona un jugador</option>

          <option *ngFor="let player of players" [value]="player._id">
            {{ player.firstName }} {{ player.lastName }}
            — {{ player.position }}
          </option>
        </select>

        <p class="message" *ngIf="loadingPlayers">
          Cargando jugadores...
        </p>

        <p class="message error" *ngIf="!loadingPlayers && players.length === 0">
          No hay jugadores registrados o no se pudieron cargar.
        </p>
      </section>

      <!-- FICHA DEL JUGADOR -->
      <section class="panel" *ngIf="selectedPlayer as player">
        <div class="section-heading">
          <div>
            <span class="eyebrow">PERFIL DEL TALENTO</span>
            <h2>{{ player.firstName }} {{ player.lastName }}</h2>
          </div>
          <span class="position-badge">{{ player.position || 'Sin posición' }}</span>
        </div>

        <div class="player-details">
          <div class="detail">
            <span>Nombre</span>
            <strong>{{ player.firstName }} {{ player.lastName }}</strong>
          </div>

          <div class="detail">
            <span>Posición</span>
            <strong>{{ player.position || 'No registrada' }}</strong>
          </div>

          <div class="detail">
            <span>Edad</span>
            <strong>{{ playerAge(player) }}</strong>
          </div>

          <div class="detail">
            <span>Club</span>
            <strong>{{ playerValue(player, 'club') }}</strong>
          </div>

          <div class="detail">
            <span>Nacionalidad</span>
            <strong>{{ playerValue(player, 'nationality') }}</strong>
          </div>

          <div class="detail">
            <span>Pie dominante</span>
            <strong>{{ playerValue(player, 'preferredFoot') }}</strong>
          </div>

          <div class="detail">
            <span>Estatura</span>
            <strong>{{ playerValue(player, 'height') }}</strong>
          </div>

          <div class="detail">
            <span>Estado</span>
            <strong>{{ playerValue(player, 'status') }}</strong>
          </div>
        </div>

        <p class="message">
          Estos son los datos disponibles en el registro del jugador.
        </p>
      </section>

      <!-- NUEVA EVALUACIÓN -->
      <section class="panel" *ngIf="selectedPlayerId">
        <div class="section-heading">
          <div>
            <span class="eyebrow">NUEVO REGISTRO</span>
            <h2>Evaluación deportiva</h2>
          </div>
        </div>

        <form #evaluationForm="ngForm" (ngSubmit)="saveEvaluation()">

          <div class="score-grid">

            <div class="score-group">
              <h3>Técnica</h3>

              <label for="control">Control</label>
              <input id="control" type="number" min="1" max="10"
                [(ngModel)]="form.technical.control"
                name="control" required>

              <label for="passing">Pase</label>
              <input id="passing" type="number" min="1" max="10"
                [(ngModel)]="form.technical.passing"
                name="passing" required>

              <label for="dribbling">Regate</label>
              <input id="dribbling" type="number" min="1" max="10"
                [(ngModel)]="form.technical.dribbling"
                name="dribbling" required>

              <label for="finishing">Definición</label>
              <input id="finishing" type="number" min="1" max="10"
                [(ngModel)]="form.technical.finishing"
                name="finishing" required>
            </div>

            <div class="score-group">
              <h3>Física</h3>

              <label for="speed">Velocidad</label>
              <input id="speed" type="number" min="1" max="10"
                [(ngModel)]="form.physical.speed"
                name="speed" required>

              <label for="endurance">Resistencia</label>
              <input id="endurance" type="number" min="1" max="10"
                [(ngModel)]="form.physical.endurance"
                name="endurance" required>

              <label for="strength">Fuerza</label>
              <input id="strength" type="number" min="1" max="10"
                [(ngModel)]="form.physical.strength"
                name="strength" required>

              <label for="agility">Agilidad</label>
              <input id="agility" type="number" min="1" max="10"
                [(ngModel)]="form.physical.agility"
                name="agility" required>
            </div>

            <div class="score-group">
              <h3>Táctica</h3>

              <label for="positioning">Posicionamiento</label>
              <input id="positioning" type="number" min="1" max="10"
                [(ngModel)]="form.tactical.positioning"
                name="positioning" required>

              <label for="vision">Visión de juego</label>
              <input id="vision" type="number" min="1" max="10"
                [(ngModel)]="form.tactical.vision"
                name="vision" required>

              <label for="decisions">Decisiones</label>
              <input id="decisions" type="number" min="1" max="10"
                [(ngModel)]="form.tactical.decisions"
                name="decisions" required>
            </div>

            <div class="score-group">
              <h3>Mental</h3>

              <label for="discipline">Disciplina</label>
              <input id="discipline" type="number" min="1" max="10"
                [(ngModel)]="form.mental.discipline"
                name="discipline" required>

              <label for="concentration">Concentración</label>
              <input id="concentration" type="number" min="1" max="10"
                [(ngModel)]="form.mental.concentration"
                name="concentration" required>

              <label for="attitude">Actitud</label>
              <input id="attitude" type="number" min="1" max="10"
                [(ngModel)]="form.mental.attitude"
                name="attitude" required>
            </div>

          </div>

          <div class="field">
            <label for="comments">Observaciones del evaluador</label>
            <textarea
              id="comments"
              [(ngModel)]="form.comments"
              name="comments"
              rows="4"
              placeholder="Describe fortalezas, debilidades y aspectos por mejorar...">
            </textarea>
          </div>

          <div class="field">
            <label for="recommendation">Recomendación</label>
            <select id="recommendation"
              [(ngModel)]="form.recommendation"
              name="recommendation" required>
              <option value="Seguimiento">Seguimiento</option>
              <option value="Preseleccionar">Preseleccionar</option>
              <option value="Seleccionar">Seleccionar</option>
              <option value="No seleccionar">No seleccionar</option>
            </select>
          </div>

          <button type="submit" class="btn-save"
            [disabled]="saving || !evaluationForm.valid">
            {{ saving ? 'Guardando...' : 'Guardar evaluación' }}
          </button>

        </form>
      </section>

      <!-- HISTORIAL -->
      <section class="panel" *ngIf="selectedPlayerId">
        <div class="section-heading">
          <div>
            <span class="eyebrow">REGISTROS CONSERVADOS</span>
            <h2>Historial de evaluaciones</h2>
          </div>

          <button type="button" class="btn-secondary"
            (click)="loadEvaluations()"
            [disabled]="loadingEvaluations">
            {{ loadingEvaluations ? 'Consultando...' : 'Actualizar historial' }}
          </button>
        </div>

        <p *ngIf="loadingEvaluations" class="message">
          Consultando evaluaciones...
        </p>

        <p *ngIf="!loadingEvaluations && evaluations.length === 0"
          class="message">
          No se encontraron evaluaciones para este jugador.
        </p>

        <article class="evaluation-card"
          *ngFor="let evaluation of evaluations; let i = index">

          <div class="evaluation-heading">
            <div>
              <span class="evaluation-number">Evaluación {{ i + 1 }}</span>
              <h3>{{ evaluation.recommendation || 'Sin recomendación' }}</h3>
              <small>{{ evaluation.createdAt ? (evaluation.createdAt | date:'dd/MM/yyyy HH:mm') : 'Fecha no disponible' }}</small>
            </div>

            <div class="overall-score">
              <strong>{{ average(evaluation) | number:'1.1-1' }}</strong>
              <span>Promedio / 10</span>
            </div>
          </div>

          <div class="history-grid">
            <div class="history-group">
              <h4>Técnica</h4>
              <div class="history-score" *ngFor="let item of technicalItems">
                <span>{{ item.label }}</span>
                <strong>{{ score(evaluation, 'technical', item.key) }}</strong>
              </div>
            </div>

            <div class="history-group">
              <h4>Física</h4>
              <div class="history-score" *ngFor="let item of physicalItems">
                <span>{{ item.label }}</span>
                <strong>{{ score(evaluation, 'physical', item.key) }}</strong>
              </div>
            </div>

            <div class="history-group">
              <h4>Táctica</h4>
              <div class="history-score" *ngFor="let item of tacticalItems">
                <span>{{ item.label }}</span>
                <strong>{{ score(evaluation, 'tactical', item.key) }}</strong>
              </div>
            </div>

            <div class="history-group">
              <h4>Mental</h4>
              <div class="history-score" *ngFor="let item of mentalItems">
                <span>{{ item.label }}</span>
                <strong>{{ score(evaluation, 'mental', item.key) }}</strong>
              </div>
            </div>
          </div>

          <div class="history-comments">
            <strong>Observaciones</strong>
            <p>{{ evaluation.comments || 'Sin observaciones registradas.' }}</p>
          </div>

        </article>
      </section>

    </main>
  `,

  styles: [`
    :host {
      display: block;
      min-width: 0;
    }

    .evaluation-page {
      padding: 26px;
      color: #17231e;
      max-width: 1500px;
      margin: 0 auto;
    }

    .page-header,
    .section-heading,
    .evaluation-heading {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }

    .page-header {
      margin-bottom: 24px;
    }

    .eyebrow {
      color: #287c54;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1.4px;
    }

    h1 {
      font-size: clamp(24px, 3vw, 32px);
      font-weight: 800;
      margin: 8px 0;
    }

    .page-header p {
      color: #7d8982;
      margin: 0;
    }

    .header-icon {
      background: #153d2d;
      color: white;
      border-radius: 14px;
      padding: 18px 22px;
      font-size: 25px;
    }

    .summary {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 20px;
    }

    .summary-card,
    .panel {
      background: #fff;
      border: 1px solid #e5ebe7;
      border-radius: 15px;
      padding: 22px;
      margin-bottom: 18px;
      min-width: 0;
    }

    .summary-card span {
      display: block;
      color: #718078;
      font-size: 13px;
    }

    .summary-card strong {
      display: block;
      font-size: 30px;
      margin-top: 8px;
    }

    .panel h2 {
      font-size: 19px;
      font-weight: 800;
      margin: 7px 0 18px;
    }

    .form-control,
    .field select,
    .field textarea,
    .score-group input {
      display: block;
      width: 100%;
      box-sizing: border-box;
      border: 1px solid #d9e3dc;
      border-radius: 9px;
      padding: 11px 12px;
      background: #fff;
      color: #17231e;
      font: inherit;
      margin-bottom: 12px;
    }

    .form-control:focus,
    .field select:focus,
    .field textarea:focus,
    .score-group input:focus {
      outline: 2px solid #b6dfc5;
      border-color: #287c54;
    }

    .player-details {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }

    .detail {
      background: #f7f9f7;
      border: 1px solid #e8ede9;
      border-radius: 10px;
      padding: 14px;
      min-width: 0;
    }

    .detail span {
      display: block;
      font-size: 12px;
      color: #718078;
      margin-bottom: 7px;
    }

    .detail strong {
      display: block;
      overflow-wrap: anywhere;
      font-size: 14px;
    }

    .position-badge {
      padding: 8px 12px;
      border-radius: 20px;
      background: #e4f4e9;
      color: #216b43;
      font-size: 12px;
      font-weight: 800;
      white-space: nowrap;
    }

    .score-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }

    .score-group {
      background: #f7f9f7;
      border: 1px solid #e8ede9;
      padding: 17px;
      border-radius: 12px;
      min-width: 0;
    }

    .score-group h3 {
      font-size: 15px;
      font-weight: 800;
      color: #287c54;
      margin: 0 0 15px;
    }

    .score-group label,
    .field label {
      display: block;
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 6px;
    }

    .field {
      margin-top: 18px;
    }

    .field textarea {
      resize: vertical;
    }

    .btn-save,
    .btn-secondary {
      border: 0;
      border-radius: 9px;
      padding: 12px 18px;
      font-weight: 700;
      cursor: pointer;
    }

    .btn-save {
      background: #153d2d;
      color: white;
      margin-top: 12px;
    }

    .btn-secondary {
      background: #e7f2eb;
      color: #205b3d;
    }

    .btn-save:disabled,
    .btn-secondary:disabled {
      opacity: .55;
      cursor: not-allowed;
    }

    .message {
      color: #718078;
      padding: 10px 0;
    }

    .error {
      color: #b42318;
    }

    .evaluation-card {
      border: 1px solid #e3eae5;
      border-radius: 13px;
      padding: 18px;
      margin-top: 16px;
      background: #fff;
    }

    .evaluation-heading {
      align-items: flex-start;
      padding-bottom: 16px;
      border-bottom: 1px solid #e8ede9;
    }

    .evaluation-number {
      color: #287c54;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
    }

    .evaluation-heading h3 {
      margin: 6px 0;
      font-size: 17px;
    }

    .evaluation-heading small {
      color: #718078;
    }

    .overall-score {
      min-width: 100px;
      text-align: center;
      background: #eaf5ed;
      border-radius: 12px;
      padding: 12px;
    }

    .overall-score strong {
      display: block;
      font-size: 26px;
      color: #216b43;
    }

    .overall-score span {
      font-size: 11px;
      color: #537360;
    }

    .history-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
      margin-top: 17px;
    }

    .history-group {
      background: #f7f9f7;
      padding: 13px;
      border-radius: 10px;
      min-width: 0;
    }

    .history-group h4 {
      margin: 0 0 10px;
      color: #287c54;
      font-size: 13px;
    }

    .history-score {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 7px 0;
      border-bottom: 1px solid #e4ebe6;
      font-size: 12px;
    }

    .history-score:last-child {
      border-bottom: 0;
    }

    .history-score strong {
      color: #153d2d;
      font-size: 14px;
    }

    .history-comments {
      background: #f7f9f7;
      border-radius: 10px;
      padding: 14px;
      margin-top: 15px;
    }

    .history-comments strong {
      font-size: 13px;
    }

    .history-comments p {
      margin: 8px 0 0;
      color: #56655c;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    @media (max-width: 1000px) {
      .player-details,
      .history-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 700px) {
      .evaluation-page {
        padding: 14px;
      }

      .summary,
      .score-grid,
      .player-details,
      .history-grid {
        grid-template-columns: 1fr;
      }

      .page-header {
        align-items: flex-start;
      }

      .header-icon {
        padding: 12px 15px;
      }

      .panel {
        padding: 16px;
      }

      .section-heading,
      .evaluation-heading {
        align-items: flex-start;
        flex-wrap: wrap;
      }
    }
  `]
})
export class EvaluationsComponent implements OnInit {
  private playerService = inject(PlayerService);
  private evaluationService = inject(EvaluationService);

  players: Player[] = [];
  evaluations: Evaluation[] = [];

  selectedPlayerId = '';

  loadingPlayers = false;
  loadingEvaluations = false;
  saving = false;

  form: any = this.emptyForm();

  technicalItems = [
    { label: 'Control', key: 'control' },
    { label: 'Pase', key: 'passing' },
    { label: 'Regate', key: 'dribbling' },
    { label: 'Definición', key: 'finishing' }
  ];

  physicalItems = [
    { label: 'Velocidad', key: 'speed' },
    { label: 'Resistencia', key: 'endurance' },
    { label: 'Fuerza', key: 'strength' },
    { label: 'Agilidad', key: 'agility' }
  ];

  tacticalItems = [
    { label: 'Posicionamiento', key: 'positioning' },
    { label: 'Visión de juego', key: 'vision' },
    { label: 'Decisiones', key: 'decisions' }
  ];

  mentalItems = [
    { label: 'Disciplina', key: 'discipline' },
    { label: 'Concentración', key: 'concentration' },
    { label: 'Actitud', key: 'attitude' }
  ];

  get selectedPlayer(): Player | undefined {
    return this.players.find(
      player => String(player._id) === String(this.selectedPlayerId)
    );
  }

  ngOnInit(): void {
    this.loadPlayers();
  }

  emptyForm(): any {
    return {
      technical: {
        control: 5,
        passing: 5,
        dribbling: 5,
        finishing: 5
      },
      physical: {
        speed: 5,
        endurance: 5,
        strength: 5,
        agility: 5
      },
      tactical: {
        positioning: 5,
        vision: 5,
        decisions: 5
      },
      mental: {
        discipline: 5,
        concentration: 5,
        attitude: 5
      },
      comments: '',
      recommendation: 'Seguimiento'
    };
  }

  loadPlayers(): void {
    this.loadingPlayers = true;

    this.playerService.list().subscribe({
      next: (response: any) => {
        this.players = this.normalizeList(response);
        this.loadingPlayers = false;
      },
      error: error => {
        this.loadingPlayers = false;
        console.error('Error cargando jugadores:', error);

        Swal.fire(
          'Error',
          error.error?.message || 'No se pudieron cargar los jugadores.',
          'error'
        );
      }
    });
  }

  onPlayerChange(): void {
    this.form = this.emptyForm();
    this.loadEvaluations();
  }

  loadEvaluations(): void {
    if (!this.selectedPlayerId) {
      this.evaluations = [];
      return;
    }

    this.loadingEvaluations = true;

    // No borramos el historial anterior antes de confirmar
    // que la nueva consulta se realizó correctamente.
    this.evaluationService.getByPlayer(this.selectedPlayerId).subscribe({
      next: (response: any) => {
        this.evaluations = this.normalizeList(response);
        this.loadingEvaluations = false;

        console.log(
          'Evaluaciones recibidas:',
          this.evaluations
        );
      },
      error: error => {
        this.loadingEvaluations = false;
        console.error('Error cargando evaluaciones:', error);

        Swal.fire(
          'No se pudo consultar el historial',
          error.error?.message ||
            'Comprueba la conexión con el servidor. Los registros anteriores no se han borrado.',
          'error'
        );
      }
    });
  }

  normalizeList(response: any): any[] {
    if (Array.isArray(response)) {
      return response;
    }

    const candidates = [
      response?.data,
      response?.evaluations,
      response?.results,
      response?.items,
      response?.data?.data,
      response?.data?.evaluations,
      response?.results?.data
    ];

    return candidates.find(value => Array.isArray(value)) || [];
  }

  playerValue(player: any, key: string): string {
    const value = player?.[key];

    if (value === null || value === undefined || value === '') {
      return 'No registrado';
    }

    return String(value);
  }

  playerAge(player: any): string {
    if (player?.age !== null && player?.age !== undefined) {
      return String(player.age);
    }

    if (player?.birthDate) {
      const birth = new Date(player.birthDate);

      if (!Number.isNaN(birth.getTime())) {
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();

        const beforeBirthday =
          today.getMonth() < birth.getMonth() ||
          (
            today.getMonth() === birth.getMonth() &&
            today.getDate() < birth.getDate()
          );

        if (beforeBirthday) {
          age--;
        }

        return age >= 0 ? String(age) : 'No registrado';
      }
    }

    return 'No registrado';
  }

  score(evaluation: any, group: string, key: string): string | number {
    const value = evaluation?.[group]?.[key];

    if (value === null || value === undefined || value === '') {
      return '—';
    }

    const numberValue = Number(value);
    return Number.isFinite(numberValue) ? numberValue : '—';
  }

  average(evaluation: any): number {
    const values = [
      ...this.technicalItems.map(item =>
        Number(evaluation?.technical?.[item.key])
      ),
      ...this.physicalItems.map(item =>
        Number(evaluation?.physical?.[item.key])
      ),
      ...this.tacticalItems.map(item =>
        Number(evaluation?.tactical?.[item.key])
      ),
      ...this.mentalItems.map(item =>
        Number(evaluation?.mental?.[item.key])
      )
    ].filter(value => Number.isFinite(value) && value >= 1 && value <= 10);

    if (!values.length) {
      return 0;
    }

    return values.reduce((total, value) => total + value, 0) / values.length;
  }

  saveEvaluation(): void {
    if (!this.selectedPlayerId) {
      Swal.fire('Atención', 'Selecciona un jugador.', 'warning');
      return;
    }

    const groups = [
      this.form.technical,
      this.form.physical,
      this.form.tactical,
      this.form.mental
    ];

    const valid = groups.every(group =>
      Object.values(group).every(value => {
        const score = Number(value);
        return Number.isFinite(score) && score >= 1 && score <= 10;
      })
    );

    if (!valid) {
      Swal.fire(
        'Puntuaciones incorrectas',
        'Todas las puntuaciones deben estar entre 1 y 10.',
        'warning'
      );
      return;
    }

    this.saving = true;

    const payload = {
      player: this.selectedPlayerId,
      technical: { ...this.form.technical },
      physical: { ...this.form.physical },
      tactical: { ...this.form.tactical },
      mental: { ...this.form.mental },
      comments: this.form.comments,
      recommendation: this.form.recommendation
    } as Evaluation;

    this.evaluationService.create(payload).subscribe({
      next: () => {
        this.saving = false;

        // Se limpia únicamente el formulario; no el historial.
        this.form = this.emptyForm();

        Swal.fire(
          'Evaluación guardada',
          'Se envió el registro al servidor. Se actualizará el historial.',
          'success'
        ).then(() => this.loadEvaluations());
      },
      error: error => {
        this.saving = false;
        console.error('Error guardando evaluación:', error);

        Swal.fire(
          'Error al guardar',
          error.error?.message ||
            'El servidor no confirmó el guardado de la evaluación.',
          'error'
        );
      }
    });
  }
}
