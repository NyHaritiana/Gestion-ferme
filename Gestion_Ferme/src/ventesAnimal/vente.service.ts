import { Injectable } from '@angular/core';
import { VenteRepository } from '../ventesAnimal/vente.repository';
import { BehaviorSubject, Observable } from 'rxjs';
import { Vente, VenteDetails, VenteListResponse } from '../ventesAnimal/vente.model';
@Injectable({ providedIn: 'root' })
export class VenteService {
    private _ventes$ = new BehaviorSubject<Vente[]>([]);
    private _loading$ = new BehaviorSubject<boolean>(false);
    private _total$ = new BehaviorSubject<number>(0);
    private _currentPage$ = new BehaviorSubject<number>(1);
    private _currentLimit$ = new BehaviorSubject<number>(10);

    constructor(private repository: VenteRepository) {}

    get ventes(): Vente[] {
      return this._ventes$.value;
  }
    get ventes$(): Observable<Vente[]> {
        return this._ventes$.asObservable();
    }

    get loading$(): Observable<boolean> {
        return this._loading$.asObservable();
    }

    get total$(): Observable<number> {
        return this._total$.asObservable();
    }

    get currentPage$(): Observable<number> {
        return this._currentPage$.asObservable();
    }

    get currentLimit$(): Observable<number> {
        return this._currentLimit$.asObservable();
    }

    loadVentes(): void {
      this._loading$.next(true);
      this.repository.getAllVentes().subscribe({
          next: (ventes) => {
              this._ventes$.next(ventes);
              this._loading$.next(false);
          },
          error: (err) => {
              console.error('Erreur chargement ventes', err);
              this._loading$.next(false);
          }
      });
  }

    createVente(vente: Vente): Observable<any> {
        this._loading$.next(true);
        return this.repository.createVente(vente);
    }

    deleteVente(id: number): void {
      this._loading$.next(true);
      this.repository.deleteVente(id).subscribe({
          next: () => {
              this.loadVentes();
          },
          error: (err) => {
              console.error('Erreur suppression vente', err);
              this._loading$.next(false);
          }
      });
  }
}