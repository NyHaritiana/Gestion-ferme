import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Vente, VenteDetails, VenteListResponse } from '../ventesAnimal/vente.model';
@Injectable({ providedIn: 'root' })
export class VenteRepository {
    private apiUrl = 'http://localhost:8080/ventes';

    constructor(private http: HttpClient) {}

    getAllVentes(): Observable<Vente[]> {
      return this.http.get<Vente[]>(this.apiUrl);
  }

    getVenteById(id: number): Observable<VenteDetails> {
        return this.http.get<VenteDetails>(`${this.apiUrl}/${id}`);
    }

    createVente(vente: Vente): Observable<any> {
        return this.http.post(this.apiUrl, vente);
    }

    deleteVente(id: number): Observable<any> {
      return this.http.delete(`${this.apiUrl}/${id}`);
  }
}