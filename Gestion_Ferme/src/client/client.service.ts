import { Injectable } from '@angular/core';
import { ClientRepository } from '../repository/client.repository';
import { BehaviorSubject } from 'rxjs';
import { Client } from '../donnees/models/client.model';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
@Injectable({ providedIn: 'root' })
export class ClientService {
  private _clients$ = new BehaviorSubject<Client[]>([]);
  private _loading$ = new BehaviorSubject<boolean>(false);

  constructor(private repository: ClientRepository) {}

  get clients$() {
    return this._clients$.asObservable();
  }

  get loading$() {
    return this._loading$.asObservable();
  }

  searchClients(term: string): void {
    this.repository.searchClients(term).subscribe({
      next: (clients) => this._clients$.next(clients),
      error: (err) => console.error('Erreur recherche clients', err)
    });
  }
  loadAllClients(): void {
    this._loading$.next(true);
    this.repository.getAllClients().subscribe({
      next: (clients) => {
        this._clients$.next(clients);
        this._loading$.next(false);
      },
      error: (err) => {
        console.error('Erreur chargement clients', err);
        this._loading$.next(false);
      }
    });
  }

  createClient(client: Client): void {
    this._loading$.next(true);
    this.repository.createClient(client).subscribe({
      next: () => {
        this.loadAllClients();
        this._loading$.next(false);
      },
      error: (err) => {
        console.error('Erreur création client', err);
        this._loading$.next(false);
      }
    });
  }
  getClientById(id: number): Observable<Client> {
      return this.repository.getClientById(id);
    }
    

    updateClient(client: Client): Observable<any> {  
      this._loading$.next(true);
      return this.repository.updateClient(client).pipe(
        tap({
          next: () => {
            this.loadAllClients();
            this._loading$.next(false);
          },
          error: (err) => {
            console.error('Erreur mise à jour client', err);
            this._loading$.next(false);
          }
        })
      );
    }

  deleteClient(id: number): void {
    this._loading$.next(true);
    this.repository.deleteClient(id).subscribe({
      next: () => {
        this.loadAllClients();
        this._loading$.next(false);
      },
      error: (err) => {
        console.error('Erreur suppression client', err);
        this._loading$.next(false);
      }
    });
  }
}