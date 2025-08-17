import { Component, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-suivi-aliments',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './suivi-aliments.component.html',
  styleUrl: './suivi-aliments.component.css',
})
export class SuiviAlimentsComponent implements OnInit {
  isCardAlimentVisible = false;
  stockAliments:any[]= [];
  constructor(private route: ActivatedRoute, private router: Router){}
  ngOnInit(): void {
   this.AfficherStockAliments(); 
  }
  tooggleAliment(){
this.isCardAlimentVisible = true;
}
closeForm(){
this.isCardAlimentVisible = false;
}
AfficherStockAliments() {
  fetch('http://localhost:5555/stockAliments/getStockAliments')
    .then(response => {
      if (!response.ok) {
        throw new Error('Erreur HTTP : ' + response.status);
      }
      return response.json();
    })
    .then(data => {
      this.stockAliments = data;
      console.log(this.stockAliments);
    })
    .catch(error => console.error('Erreur lors du chargement:', error));
}
ajouterAliment(event: Event) {
  event.preventDefault(); // Empêche le rechargement de la page

  const form = event.target as HTMLFormElement;

  const data = {
    nom: (form.querySelector('[name="nom"]') as HTMLInputElement).value,
    unite: (form.querySelector('[name="unite"]') as HTMLInputElement).value,
    prix_unitaire: parseFloat((form.querySelector('[name="prix_unitaire"]') as HTMLInputElement).value),
    quantite: parseFloat((form.querySelector('[name="quantite"]') as HTMLInputElement).value)
  };

  fetch('http://localhost:8080/aliment/ajoutAliment', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  })
  .then(response => {
    if (!response.ok) throw new Error("Erreur lors de l'ajout");
    return response.json();
  })
  .then(result => {
    alert(result.message);
    form.reset(); // Réinitialise le formulaire
  })
  .catch(error => {
    console.error("Erreur:", error);
    alert("Une erreur est survenue.");
    this.closeForm();
    this.AfficherStockAliments();
  });
}


}

