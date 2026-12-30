import { API_BASE_URL } from './api.config';

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Trial } from './models';

@Injectable({
  providedIn: 'root'
})
export class TrialService {

  private http = inject(HttpClient);
  private api = `${API_BASE_URL}/trials`;

  list(): Observable<Trial[]> {
    return this.http.get<any>(this.api).pipe(
      map(response => {
        if (Array.isArray(response)) return response;
        return response?.data || [];
      })
    );
  }

  get(id: string): Observable<Trial> {
    return this.http.get<Trial>(`${this.api}/${id}`);
  }

  create(data: Partial<Trial>): Observable<Trial> {
    return this.http.post<Trial>(this.api, data);
  }

  updateStatus(
    id: string,
    status: Trial['status']
  ): Observable<any> {
    return this.http.patch(`${this.api}/${id}/status`, { status });
  }
}
