import { ProductionService } from './../production/ProductionService';
import { Component, OnInit } from '@angular/core';
import { AnimalService } from '../animal/animal.service';
import { Animal } from '../animal/animal.model'; // adapte le chemin
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ImageTestComponent } from "../image-test/image-test.component";



@Component({
  standalone: true,
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  imports: [RouterModule, ImageTestComponent]
})
export class HomeComponent implements OnInit {
  imageUrl = 'assets/fer2.jpg';
  data: Animal[] = [];
  totalAnimaux: number = 0;
  soinsEnAttente: number = 0;
  totalProductionToday: number = 0;
totalProductionYesterday: number = 0;
productionPourcentage: number = 0;

  constructor(private animalService: AnimalService, private productionService:ProductionService, private http:HttpClient) {}
  ngOnInit(): void {


      
    
  }
  
  
  
  
}
