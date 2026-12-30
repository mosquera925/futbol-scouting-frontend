
import { API_BASE_URL } from './api.config';

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Evaluation } from './models';

@Injectable({
  providedIn: 'root'
})
export class EvaluationService {

  private http = inject(HttpClient);
  private api = `${API_BASE_URL}/evaluations`;

  // Crear evaluación
  create(data: Evaluation): Observable<Evaluation> {
    return this.http.post<Evaluation>(this.api, data);
  }

  // Obtener todas las evaluaciones
  getAll(): Observable<Evaluation[]> {
    return this.http.get<Evaluation[]>(this.api).pipe(
      map(response => Array.isArray(response) ? response : [])
    );
  }

  // Obtener evaluaciones de un jugador
  getByPlayer(playerId: string): Observable<Evaluation[]> {
    return this.http.get<Evaluation[]>(
      `${this.api}/player/${playerId}`
    ).pipe(
      map(response => Array.isArray(response) ? response : [])
    );
  }

  // Obtener una evaluación específica
  getById(id: string): Observable<Evaluation> {
    return this.http.get<Evaluation>(
      `${this.api}/${id}`
    );
  }

  // Historial de evaluaciones
  history(playerId: string): Observable<Evaluation[]> {
    return this.getByPlayer(playerId);
  }

  // Actualizar evaluación
  update(id: string, data: Partial<Evaluation>): Observable<Evaluation> {
    return this.http.put<Evaluation>(
      `${this.api}/${id}`,
      data
    );
  }

  // Eliminar evaluación
  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.api}/${id}`
    );
  }
}
