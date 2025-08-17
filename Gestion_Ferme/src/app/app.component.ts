import { SuiviAlimentsComponent } from './suivi-aliments/suivi-aliments.component';
import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router'; // Ajoutez ces imports
import { AnimalComponent } from './animal/animal.component';
import { HomeComponent } from './home/home.component';
import { AjoutComponent } from './ajout/ajout.component';
import { VaccinationComponent } from './vaccination/vaccination.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { AnimalService } from './animal/animal.service';
import { ProductionComponent } from './production/production.component';



@Component({
  
  selector: 'app-root',
  
  imports: [
    RouterOutlet,
    RouterLink,        
    RouterLinkActive,  
    AnimalComponent,             
    HomeComponent ,
    AjoutComponent,
    VaccinationComponent,
    SuiviAlimentsComponent,
    ProductionComponent,
  
    NgxPaginationModule
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'Gestion_Ferme';
}