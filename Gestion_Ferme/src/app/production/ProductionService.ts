import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
import { BehaviorSubject, Observable, tap, map} from 'rxjs'

@Injectable({
  providedIn: 'root'
})
export class ProductionService {
  private refreshSubject = new Subject<void>();
  refresh$ = this.refreshSubject.asObservable();

  constructor(private http: HttpClient) {}
  private refreshStatsSource = new BehaviorSubject<boolean>(false);
  refreshStats$ = this.refreshStatsSource.asObservable();
  private statsSubject = new BehaviorSubject<any[]>([]);
  currentStats$ = this.statsSubject.asObservable();

  triggerRefreshStats() {
    this.refreshStatsSource.next(true); // notifie que stats doivent être recalculées
  }
  // Notification pour forcer un refresh si besoin
  notifyRefresh() {
    this.refreshSubject.next();
  }

  // Récupérer toutes les productions
  listeProductions() {
    return this.http.get("http://localhost:5555/production/liste");
  }
  updateProductionStats(stats: any[]): void {
    this.statsSubject.next(stats);
  }
  
  // Modifiez updateProductionQuantity pour une meilleure correspondance
  updateProductionQuantity(produit: string, quantiteDiff: number): void {
    const produitLower = produit.toLowerCase();
    const currentStats = this.statsSubject.value;
    
    const updatedStats = currentStats.map(stat => {
      const statProduitLower = stat.type_produit.toLowerCase();
      
      // Correspondance exacte ou partielle pour "Viande de porc"
      if ((statProduitLower === produitLower) ||
          (statProduitLower.includes('porc') && produitLower.includes('porc'))) {
        return {
          ...stat,
          quantite: Math.max(0, stat.quantite + quantiteDiff)
        };
      }
      return stat;
    });
    
    this.statsSubject.next(updatedStats);
  }
  loadProductionStats(): Observable<any> {
    return this.http.get("http://localhost:5555/production/totaux").pipe(
      map((result: any) => {
        if (result.status && result.data) {
          return [
            { type_produit: 'Oeuf', quantite: result.data.total_oeufs || 0, unite: 'Oeufs' },
            { type_produit: 'Viande de porc', quantite: result.data.total_viandes || 0, unite: 'Kilogrammes' },
            { type_produit: 'Lait', quantite: result.data.total_lait || 0, unite: 'Litres' }
          ];
        }
        return [];
      }),
     
    );
  }
  loadAndBroadcastStats(): Observable<any> {
    return this.loadProductionStats().pipe(
      tap(stats => {
        this.updateProductionStats(stats);
        this.triggerRefreshStats(); // Ajoutez cette ligne
      })
    );
  }
  
  
}
