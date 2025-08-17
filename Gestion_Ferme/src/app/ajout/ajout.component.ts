import { Component, ViewChild, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AnimalService } from '../animal/animal.service';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  standalone: true,
  imports: [FormsModule, CommonModule],
  selector: 'app-ajout',
  templateUrl: './ajout.component.html',
  styleUrls: ['./ajout.component.scss']
})
export class AjoutComponent implements OnInit {
  @ViewChild('animalForm') animalForm!: NgForm;

  type: string = "";
  race: string = "";
  dateNaissanceInput: string = new Date().toISOString().split('T')[0];
  sexe: string = "";
  statut: string = "";
  animalId!: number | null; 
  maxDate: string = new Date().toISOString().split('T')[0];

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private animalService: AnimalService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.animalId = +idParam;
      this.chargerAnimal(this.animalId);
    } else {
      this.animalId = null;
    }
  }

  chargerAnimal(id: number) {
    this.http.get(`http://localhost:5555/animal/${id}`)
      .subscribe({
        next: (res: any) => {
          const animal = res.data;
          this.type = animal.type;
          this.race = animal.race;
          // Reformater la date si nécessaire
          this.dateNaissanceInput = new Date(animal.dateNaissance).toISOString().split('T')[0];
          this.sexe = animal.sexe;
          this.statut = animal.statut;
        },
        error: (err) => {
          console.error('Erreur chargement animal:', err);
          alert('Erreur lors du chargement de l\'animal.');
        }
      });
}

  onDateChange() {
    console.log('Date sélectionnée:', this.dateNaissanceInput);
  }

  ajout_Animal() {
    if (!this.animalForm.valid) {
      alert('Veuillez remplir tous les champs correctement');
      return;
    }

    const bodyData = {
      type: this.type,
      race: this.race,
      dateNaissance: this.dateNaissanceInput,
      sexe: this.sexe,
      statut: this.statut
    };

    if (this.animalId) {
      // Modification
      this.http.put(`http://localhost:5555/animal/update/${this.animalId}`, bodyData)
        .subscribe({
          next: (res: any) => {
            if (res.status) {
              alert('Modification réussie 🎉');
              this.router.navigate(['/animal/liste']);
            }
          },
          error: (err) => {
            console.error('Erreur de modification:', err);
            alert(`Erreur: ${err.error?.message || err.message}`);
          }
        });
    } else {
      // Ajout
      this.http.post("http://localhost:5555/animal/ajout", bodyData)
        .subscribe({
          next: (res: any) => {
            if (res.status) {
              alert('Ajout réussi ✅');
              this.resetForm();
              this.router.navigate(['/animal/liste']);
            }
          },
          error: (err) => {
            console.error('Erreur ajout:', err);
            alert(`Erreur: ${err.error?.message || err.message}`);
          }
        });
    }
  }

  resetForm() {
    this.animalForm.resetForm();
    this.dateNaissanceInput = new Date().toISOString().split('T')[0];
    this.type = "";
    this.race = "";
    this.sexe = "";
    this.statut = "";
  }
}
