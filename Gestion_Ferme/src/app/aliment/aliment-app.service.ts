import { Injectable, signal } from '@angular/core';
import { AlimentService } from './aliment.service';
import { Aliment } from './aliment.model';
import { AlimentAjout } from './alimentAjout';
import { Observable } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class AlimentAppService {
  aliments = signal<Aliment[]>([]);

  constructor(private alimentService: AlimentService) {}
  loadAliments(): void {
    this.alimentService.getAliments().subscribe({
      next: (data) => this.aliments.set(data),
      error: (error) => console.error('Erreur lors du chargement des aliments', error)
    });
  }
  getAlimentById(id: number): Observable<Aliment> {
    return this.alimentService.getAlimentById(id);
  }
  
  
  ajouterAliment(aliment: AlimentAjout): void {
    this.alimentService.ajouterAliment(aliment).subscribe({
      next: () => this.loadAliments(),
      error: (err: any) => console.error('Erreur lors de l’ajout', err) 
    });
  }
  
  supprimerAliment(id: number): void {
    this.alimentService.deleteAliment(id).subscribe({
      next: () => this.loadAliments(),
      error: (err) => console.error('Erreur lors de la suppression', err)
    });
  }
  mettreAJourAliment(aliment: Aliment): void {
    this.alimentService.updateAliment(aliment).subscribe({
      next: () => this.loadAliments(),
      error: (err) => console.error('Erreur lors de la mise à jour', err)
    });
  }
}
