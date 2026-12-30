
import {
  Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  inject
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';
import { Chart, registerables } from 'chart.js';

import { PlayerService } from '../core/player.service';
import { Player } from '../core/models';

Chart.register(...registerables);

@Component({
  standalone: true,
  imports: [RouterLink, NgFor, NgIf],
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow text-green">RESUMEN GENERAL</span>
        <h1>Dashboard</h1>
        <p class="muted">
          Monitorea el talento y la actividad de captación.
        </p>
      </div>

      <a routerLink="/jugadores/nuevo" class="btn-primary">
        <i class="bi bi-plus-lg"></i>
        Registrar talento
      </a>
    </div>

    <div *ngIf="loading" class="panel">
      Cargando información de los talentos...
    </div>

    <div *ngIf="errorMessage" class="alert alert-danger">
      {{ errorMessage }}
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon green">
          <i class="bi bi-people"></i>
        </div>
        <span>TALENTOS REGISTRADOS</span>
        <strong>{{ players.length }}</strong>
        <small>Base general</small>
      </div>

      <div class="stat-card">
        <div class="stat-icon blue">
          <i class="bi bi-search"></i>
        </div>
        <span>EN EVALUACIÓN</span>
        <strong>{{ count('En evaluación') }}</strong>
        <small>Seguimiento técnico</small>
      </div>

      <div class="stat-card">
        <div class="stat-icon amber">
          <i class="bi bi-star"></i>
        </div>
        <span>PRESELECCIONADOS</span>
        <strong>{{ count('Preseleccionado') }}</strong>
        <small>Talentos destacados</small>
      </div>

      <div class="stat-card">
        <div class="stat-icon purple">
          <i class="bi bi-patch-check"></i>
        </div>
        <span>SELECCIONADOS</span>
        <strong>{{ count('Seleccionado') }}</strong>
        <small>Proceso completado</small>
      </div>
    </div>

    <!-- GRÁFICOS -->
    <div class="dashboard-charts">

      <!-- Gráfico 1: Posiciones -->
      <div class="panel chart-panel">
        <div class="panel-head">
          <div>
            <h3>Distribución por posición</h3>
            <p>Composición de la base de talentos</p>
          </div>
          <span class="panel-tag">GENERAL</span>
        </div>

        <div class="chart-wrap">
          <canvas #positionChart></canvas>
        </div>
      </div>

      <!-- Gráfico 2: Estados -->
      <div class="panel chart-panel">
        <div class="panel-head">
          <div>
            <h3>Estado de captación</h3>
            <p>Distribución de los procesos</p>
          </div>
          <span class="panel-tag">ESTADOS</span>
        </div>

        <div class="chart-wrap">
          <canvas #statusChart></canvas>
        </div>
      </div>

      <!-- Gráfico 3: Edades -->
      <div class="panel chart-panel">
        <div class="panel-head">
          <div>
            <h3>Distribución por edades</h3>
            <p>Clasificación de los talentos registrados</p>
          </div>
          <span class="panel-tag">EDAD</span>
        </div>

        <div class="chart-wrap">
          <canvas #ageChart></canvas>
        </div>
      </div>

      <!-- Gráfico 4: Origen -->
      <div class="panel chart-panel">
        <div class="panel-head">
          <div>
            <h3>Origen de los registros</h3>
            <p>Canales de captación de jugadores</p>
          </div>
          <span class="panel-tag">CAPTACIÓN</span>
        </div>

        <div class="chart-wrap">
          <canvas #sourceChart></canvas>
        </div>
      </div>

    </div>

    <!-- ÚLTIMOS REGISTROS -->
    <div class="panel recent-panel">
      <div class="panel-head">
        <div>
          <h3>Últimos talentos registrados</h3>
          <p>Los perfiles incorporados recientemente</p>
        </div>

        <a routerLink="/jugadores" class="text-link">
          Ver todos
          <i class="bi bi-arrow-right"></i>
        </a>
      </div>

      <div class="table-responsive">
        <table class="table align-middle">
          <thead>
            <tr>
              <th>JUGADOR</th>
              <th>POSICIÓN</th>
              <th>EDAD</th>
              <th>ORIGEN</th>
              <th>ESTADO</th>
            </tr>
          </thead>

          <tbody>
            <tr *ngFor="let p of players.slice(0, 5)">
              <td>
                <strong>
                  {{ p.firstName }} {{ p.lastName }}
                </strong>
              </td>

              <td>{{ p.position }}</td>
              <td>{{ p.age ?? '—' }}</td>
              <td>{{ sourceName(p.registrationSource) }}</td>

              <td>
                <span class="status-pill">
                  {{ p.status }}
                </span>
              </td>
            </tr>

            <tr *ngIf="!loading && !players.length">
              <td colspan="5" class="empty">
                Todavía no hay talentos registrados.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class DashboardComponent implements AfterViewInit, OnDestroy {

  @ViewChild('positionChart')
  positionChartRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('statusChart')
  statusChartRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('ageChart')
  ageChartRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('sourceChart')
  sourceChartRef!: ElementRef<HTMLCanvasElement>;

  private service = inject(PlayerService);

  private charts: Chart[] = [];

  players: Player[] = [];

  loading = true;
  errorMessage = '';

  private viewReady = false;

  statuses = [
    'Registrado',
    'En evaluación',
    'Preseleccionado',
    'Seleccionado',
    'No seleccionado'
  ];

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    this.service.list({ limit: '200' }).subscribe({

      next: rows => {
        this.players = [...rows].sort((a, b) => {
          return new Date(b.createdAt || 0).getTime() -
                 new Date(a.createdAt || 0).getTime();
        });

        this.loading = false;
        this.drawCharts();
      },

      error: err => {
        console.error('Error cargando Dashboard:', err);

        this.players = [];
        this.loading = false;

        this.errorMessage =
          'No se pudieron cargar los talentos. Verifica que el servidor esté funcionando.';

        this.drawCharts();
      }
    });
  }

  count(status: string): number {
    return this.players.filter(
      p => p.status === status
    ).length;
  }

  sourceName(source?: string): string {
    switch (source) {
      case 'online':
        return 'En línea';

      case 'scout':
        return 'Ojeador';

      case 'trial':
        return 'Convocatoria';

      default:
        return 'No especificado';
    }
  }

  private destroyCharts(): void {
    this.charts.forEach(chart => chart.destroy());
    this.charts = [];
  }

  drawCharts(): void {

    if (!this.viewReady) {
      return;
    }

    this.destroyCharts();

    this.drawPositionChart();
    this.drawStatusChart();
    this.drawAgeChart();
    this.drawSourceChart();
  }

  // 1. DISTRIBUCIÓN POR POSICIÓN
  private drawPositionChart(): void {

    const canvas = this.positionChartRef?.nativeElement;
    if (!canvas) return;

    const positions = [
      'Portero',
      'Defensa central',
      'Lateral',
      'Mediocampista',
      'Extremo',
      'Delantero',
      'Otro'
    ];

    const values = positions.map(position =>
      this.players.filter(player =>
        (player.position || '').trim().toLowerCase() ===
        position.toLowerCase()
      ).length
    );

    this.charts.push(new Chart(canvas, {
      type: 'bar',

      data: {
        labels: positions,
        datasets: [{
          label: 'Jugadores',
          data: values,
          backgroundColor: [
            '#2f8b62',
            '#3d9b70',
            '#70b98d',
            '#b8e45b',
            '#d5a441',
            '#5488c7',
            '#89958e'
          ],
          borderRadius: 7,
          borderSkipped: false,
          maxBarThickness: 38
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: { display: false }
        },

        scales: {
          y: {
            beginAtZero: true,
            ticks: { precision: 0, stepSize: 1 }
          },
          x: {
            grid: { display: false }
          }
        }
      }
    }));
  }

  // 2. DISTRIBUCIÓN POR ESTADO
  private drawStatusChart(): void {

    const canvas = this.statusChartRef?.nativeElement;
    if (!canvas) return;

    const values = this.statuses.map(status =>
      this.count(status)
    );

    this.charts.push(new Chart(canvas, {
      type: 'doughnut',

      data: {
        labels: this.statuses,
        datasets: [{
          data: values,
          backgroundColor: [
            '#5488c7',
            '#d5a441',
            '#8b72c7',
            '#2f8b62',
            '#c65d5d'
          ],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',

        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              padding: 15
            }
          }
        }
      }
    }));
  }

  // 3. DISTRIBUCIÓN POR EDADES
  private drawAgeChart(): void {

    const canvas = this.ageChartRef?.nativeElement;
    if (!canvas) return;

    const groups = [
      { label: '12 años o menos', min: 0, max: 12 },
      { label: '13 - 15 años', min: 13, max: 15 },
      { label: '16 - 18 años', min: 16, max: 18 },
      { label: '19 - 21 años', min: 19, max: 21 },
      { label: '22 años o más', min: 22, max: 100 }
    ];

    const labels = groups.map(group => group.label);

    const values = groups.map(group =>
      this.players.filter(player => {
        const age = Number(player.age);

        return Number.isFinite(age) &&
          age >= group.min &&
          age <= group.max;
      }).length
    );

    this.charts.push(new Chart(canvas, {
      type: 'bar',

      data: {
        labels,
        datasets: [{
          label: 'Jugadores',
          data: values,
          backgroundColor: '#5488c7',
          borderRadius: 7,
          maxBarThickness: 48
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: { display: false }
        },

        scales: {
          y: {
            beginAtZero: true,
            ticks: { precision: 0, stepSize: 1 }
          },
          x: {
            grid: { display: false }
          }
        }
      }
    }));
  }

  // 4. ORIGEN DE LOS REGISTROS
  private drawSourceChart(): void {

    const canvas = this.sourceChartRef?.nativeElement;
    if (!canvas) return;

    const sources = [
      { key: 'online', label: 'En línea' },
      { key: 'scout', label: 'Ojeador' },
      { key: 'trial', label: 'Convocatoria' }
    ];

    const labels = [
      ...sources.map(source => source.label),
      'No especificado'
    ];

    const values = [
      ...sources.map(source =>
        this.players.filter(player =>
          player.registrationSource === source.key
        ).length
      ),
      this.players.filter(player =>
        !['online', 'scout', 'trial'].includes(
          player.registrationSource || ''
        )
      ).length
    ];

    this.charts.push(new Chart(canvas, {
      type: 'pie',

      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: [
            '#2f8b62',
            '#5488c7',
            '#d5a441',
            '#89958e'
          ],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              padding: 15
            }
          }
        }
      }
    }));
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }
}
