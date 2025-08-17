import { Injectable } from '@angular/core';

import { StockService } from './stock.service';
import { MouvementStock } from './mouvement-stock.model';
import { StockActuel } from './stock-actuel.model';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class StockAppService {
  constructor(private stockService: StockService) {}

 /* getStocksAlerte() {
    return this.stockService.getAlertes().pipe(
      map(stocks => stocks.filter(s => s.seuil_alerte))
    );
  }*/

  getValeurTotaleStock() {
    return this.stockService.stock$.pipe(
      map(stocks => stocks.reduce((acc, curr) => acc + curr.valeur_stock, 0))
    );
  }
}