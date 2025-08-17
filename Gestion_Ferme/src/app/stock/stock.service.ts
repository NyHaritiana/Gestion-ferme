import { Injectable } from '@angular/core';
import { StockRepository } from './stock.repository';
import { MouvementStock } from './mouvement-stock.model';
import { StockActuel } from './stock-actuel.model';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class StockService {
  private _stock$ = new BehaviorSubject<StockActuel[]>([]);
  
  constructor(private stockRepo: StockRepository) {}

  get stock$() {
    return this._stock$.asObservable();
  }

  loadStock(): void {
    this.stockRepo.getStockActuel().subscribe(stock => {
      this._stock$.next(stock);
    });
  }

  ajouterMouvement(mouvement: Partial<MouvementStock>) {
    return this.stockRepo.createMouvement(mouvement).subscribe(() => {
      this.loadStock(); // Rafraîchit les données
    });
  }

  getAlertes() {
    return this.stockRepo.getAlertes();
  }

  getHistorique() {
    return this.stockRepo.getHistorique();
  }
  // Ajouter ces méthodes à la classe existante
updateMouvement(id: number, changes: Partial<MouvementStock>): void {
    this.stockRepo.updateMouvement(id, changes).subscribe({
      next: () => this.loadStock(),
      error: (err) => console.error('Erreur mise à jour', err)
    });
  }
  
  deleteMouvement(id: number): void {
    this.stockRepo.deleteMouvement(id).subscribe({
      next: () => this.loadStock(),
      error: (err) => console.error('Erreur suppression', err)
    });
  }
  private _searchResults$ = new BehaviorSubject<StockActuel[]>([]);

searchStocks(criteria: any): void {
  this.stockRepo.searchStocks(criteria).subscribe({
    next: results => this._searchResults$.next(results),
    error: err => console.error('Erreur recherche', err)
  });
}

get searchResults$() {
  return this._searchResults$.asObservable();
}
formatDateForDisplay(date: string | Date): string {
  if (typeof date === 'string') {
    return date;
  }
  return date.toISOString().split('T')[0];
}
}