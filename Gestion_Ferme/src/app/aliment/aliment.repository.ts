import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Aliment } from './aliment.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AlimentRepository {
  private baseUrl = 'http://localhost:5555/aliment';

  constructor(private http: HttpClient) {}
  searchAliments(term: string): Observable<Aliment[]> {
    return this.http.get<Aliment[]>(`${this.baseUrl}/aliments?search=${term}`);
  }

  getAliments(): Observable<Aliment[]> {
    return this.http.get<Aliment[]>(`${this.baseUrl}/getAliments`);
  }
  getAlimentById(id: number): Observable<Aliment> {
    return this.http.get<Aliment>(`${this.baseUrl}/getById/${id}`);
  }
  ajouterAliment(aliment: Aliment): Observable<any> {
    return this.http.post(`${this.baseUrl}/ajoutAliment`, aliment);
  }
  updateAliment(aliment: Aliment): Observable<any> {
    return this.http.patch(`${this.baseUrl}/update`, aliment);
  }
  deleteAliment(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/delete/${id}`);
  }
}
