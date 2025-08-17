import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Client } from '../donnees/models/client.model';
@Injectable({ providedIn: 'root' })
export class ClientRepository {
  private apiUrl = 'http://localhost:8080/client';

  constructor(private http: HttpClient) {}
  searchClients(term: string): Observable<Client[]> {
    return this.http.get<Client[]>(`${this.apiUrl}/clients?search=${term}`);
  }

  getAllClients(): Observable<Client[]> {
    return this.http.get<Client[]>(`${this.apiUrl}/getClients`);
  }

  getClientById(id: number): Observable<Client> {
    return this.http.get<Client>(`${this.apiUrl}/getById/${id}`);
  }

  createClient(client: Client): Observable<any> {
    return this.http.post(`${this.apiUrl}/ajoutClient`, client);
  }

  updateClient(client: Client): Observable<any> {
    return this.http.patch(`${this.apiUrl}/update`, client);
  }

  deleteClient(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete/${id}`);
  }
}