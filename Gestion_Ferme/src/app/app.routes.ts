import { Vente } from './../ventesAnimal/vente.model';
import { Routes } from '@angular/router';
import { AnimalComponent } from './animal/animal.component';
import { HomeComponent } from './home/home.component';
import { AjoutComponent } from './ajout/ajout.component';
import { VaccinationComponent } from './vaccination/vaccination.component';

import { ProductionComponent } from './production/production.component';

import { VenteComponent } from './vente/vente.component';
import { AlimentComponent } from './aliment/aliment.component';
import { RationComponent } from './ration/ration.component';
import { HistoriqueComponent } from './historique/historique.component';
import { StockComponent } from './stock/stock.component';


export const routes: Routes = [
    {path: 'home', component: HomeComponent},
    {path:'animal/liste', component: AnimalComponent},
    {path:'animal/productionJournaliere', component: ProductionComponent},
    {path:'ventes', component: VenteComponent},
    {path:'animal/Production', component: ProductionComponent},
    {path:'animal/vaccination', component: VaccinationComponent},
    {path:'animal/aliments', component: AlimentComponent},
    {path:'ration', component: RationComponent},
    {path:'historiques', component: HistoriqueComponent},
    {path:'stockAliments', component: StockComponent},
    {path:'', redirectTo: 'home', pathMatch: 'full'},


];
