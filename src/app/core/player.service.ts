
import { API_BASE_URL } from './api.config';

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Player } from './models';

interface PlayerListResponse {
  data: Player[];
  total: number;
  page: number;
  pages: number;
}

@Injectable({ providedIn: 'root' })
export class PlayerService {
  private api = `${API_BASE_URL}/players`;

  constructor(private http: HttpClient) {}

  list(filters: Record<string, string> = {}) {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params = params.set(key, value);
      }
    });

    return this.http
      .get<Player[] | PlayerListResponse>(this.api, { params })
      .pipe(
        map(response => {
          return Array.isArray(response)
            ? response
            : response.data || [];
        })
      );
  }

  get(id: string) {
    return this.http.get<Player>(`${this.api}/${id}`);
  }

  create(data: FormData) {
    return this.http.post<Player>(this.api, data);
  }

  update(id: string, data: FormData) {
    return this.http.put<Player>(`${this.api}/${id}`, data);
  }

  remove(id: string) {
    return this.http.delete(`${this.api}/${id}`);
  }
}
