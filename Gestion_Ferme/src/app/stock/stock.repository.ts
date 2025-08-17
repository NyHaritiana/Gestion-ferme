import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MouvementStock } from './mouvement-stock.model';
import { StockActuel } from './stock-actuel.model';
import { OperationType } from './mouvement-stock.model';
import { HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class StockRepository {
  private apiUrl = 'http://localhost:8080/stockAliments';

  constructor(private http: HttpClient) {}

  createMouvement(mouvement: Partial<MouvementStock>): Observable<MouvementStock> {
    return this.http.post<MouvementStock>(`${this.apiUrl}/mouvementStock`, mouvement);
  }

  getHistorique(): Observable<MouvementStock[]> {
    return this.http.get<MouvementStock[]>(`${this.apiUrl}/historiqueStock`);
  }

  getStockActuel(): Observable<StockActuel[]> {
    return this.http.get<StockActuel[]>(`${this.apiUrl}/stockActuel`);
  }

  getAlertes(): Observable<StockActuel[]> {
    return this.http.get<StockActuel[]>(`${this.apiUrl}/alertesStock`);
  }
  // Ajouter ces méthodes à la classe existante
updateMouvement(id: number, mouvement: Partial<MouvementStock>): Observable<MouvementStock> {
    return this.http.patch<MouvementStock>(`${this.apiUrl}/mouvements/${id}`, mouvement);
  }
  
  deleteMouvement(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/mouvements/${id}`);
  }
  
  getMouvementById(id: number): Observable<MouvementStock> {
    return this.http.get<MouvementStock>(`${this.apiUrl}/mouvements/${id}`);
  }
  searchStocks(criteria: {
    aliment?: string;
    type?: OperationType;
    dateDebut?: string;
    dateFin?: string;
    seuil?: number;
  }): Observable<StockActuel[]> {
    return this.http.get<StockActuel[]>(`${this.apiUrl}/recherche`, { 
      params: this.createSearchParams(criteria) 
    });
  }
  
  private createSearchParams(criteria: any): HttpParams {
    let params = new HttpParams();
    Object.keys(criteria).forEach(key => {
      if (criteria[key] !== undefined && criteria[key] !== '') {
        params = params.append(key, criteria[key].toString());
      }
    });
    return params;
  }
}