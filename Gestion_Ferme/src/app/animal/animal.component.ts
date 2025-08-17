import { Component, ViewChild, ElementRef, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RouterLink } from '@angular/router';
import { AjoutComponent } from '../ajout/ajout.component';
import { AnimalService } from './animal.service';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';

declare var bootstrap: any;

@Component({
  standalone: true,
  selector: 'app-animal',
  imports: [FormsModule, CommonModule, RouterModule, RouterLink, AjoutComponent, NgxPaginationModule],
  templateUrl: './animal.component.html',
  styleUrls: ['./animal.component.scss']
})
export class AnimalComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('formModal') formModal!: ElementRef;
  @ViewChild('animalForm') animalForm!: NgForm;
  @ViewChild('successModal') successModal!: ElementRef;
  @ViewChild('confirmDeleteModal') confirmDeleteModal!: ElementRef;
  @ViewChild('typeRaceModal') typeRaceModal!: ElementRef;

typeRaceModalInstance: any;
nouveauType: string = '';
nouvelleRace: string = '';

confirmDeleteModalInstance: any;
animalASupprimerId: number | null = null;
successModalInstance: any;
successMessage: string = ''

  modalInstance: any;
  searchCriteria = { animalId: '', statut: '', type: '' };
searchInput: string = '';
 
  animalArray: any[] = [];
  isResultLoaded = false;
  isUpdateFormActive = false;
  private subscription!: Subscription;

  animalId!: number | undefined;
  type: string = "";
  race: string = "";
  dateNaissance!: Date;
  sexe: string = "";
  statut: string = "";
  dateNaissanceInput: string = new Date().toISOString().split('T')[0];
  maxDate: string = new Date().toISOString().split('T')[0];
 

currentPage: number = 1;
itemsPerPage: number = 5;

stats: any[] = [];
  constructor(private http: HttpClient, private animalService: AnimalService, private router: Router) {}
  //ngOnInit
  ngOnInit(): void {
    this.loadAnimals();
    this.subscription = this.animalService.refresh$.subscribe(() => {
      this.loadAnimals();
    });
    this.getStatistiques();
    this.getTypes();
  }

// Dans la classe AnimalComponent
openModal() {
  if (this.modalInstance) {
    // Désactive complètement le backdrop
    const modalElement = this.formModal.nativeElement;
    modalElement.style.backgroundColor = 'transparent';
    
    // Rend la modal cliquable mais pas son arrière-plan
    modalElement.style.pointerEvents = 'none';
    
    const modalContent = modalElement.querySelector('.modal-dialog');
    if (modalContent) {
      modalContent.style.pointerEvents = 'auto';
    }
    
    this.modalInstance.show();
    
    // Force le body à rester scrollable
    document.body.classList.add('modal-open-custom');
  }
}

closeModal() {
  if (this.modalInstance) {
    this.modalInstance.hide();
    document.body.classList.remove('modal-open-custom');
  }
}

openTypeModal(): void {
  if (this.typeRaceModalInstance) {
    this.typeRaceModalInstance.show();
  }
}

closeTypeModal(): void {
  if (this.typeRaceModalInstance) {
    this.typeRaceModalInstance.hide();
  }
}

ajouterTypeEtRace(): void {
  if (!this.nouveauType || !this.nouvelleRace) {
    alert('Veuillez remplir les deux champs');
    return;
  }

  const body = {
    type: this.nouveauType,
    race: this.nouvelleRace
  };

  this.http.post('http://localhost:5555/typeRace/ajout', body)
    .subscribe({
      next: (res: any) => {
        if (res.status) {
          this.showSuccessMessage("Type et Race ajoutés avec succès");
          this.nouveauType = '';
          this.nouvelleRace = '';
          this.closeTypeModal();
        }
      },
      error: (err) => {
        console.error('Erreur lors de l\'ajout type/race:', err);
        alert(`Erreur: ${err.error?.message || err.message}`);
      }
    });
}

typesDisponibles: string[] = [];

getTypes() {
  this.http.get<any>('http://localhost:5555/types').subscribe({
    next: (res) => {
      if (res.status) {
        this.typesDisponibles = res.data;
      }
    },
    error: (err) => {
      console.error('Erreur récupération des types', err);
    }
  });
}



ngAfterViewInit(): void {
  if (this.formModal) {
    this.modalInstance = new bootstrap.Modal(this.formModal.nativeElement, {
      backdrop: false,
      keyboard: true
    });
  }
  setTimeout(() => {
    if (this.successModal) {
      this.successModalInstance = new bootstrap.Modal(this.successModal.nativeElement, {
        backdrop: false,
        keyboard: true
      });
    }
  }, 0);

  setTimeout(() => {
    if (this.confirmDeleteModal) {
      this.confirmDeleteModalInstance = new bootstrap.Modal(this.confirmDeleteModal.nativeElement, {
        backdrop: false,
        keyboard: true
      });
    }
  }, 0);

  setTimeout(() => {
    if (this.typeRaceModal) {
      this.typeRaceModalInstance = new bootstrap.Modal(this.typeRaceModal.nativeElement, {
        backdrop: 'static',
        keyboard: false
      });
    }
  }, 0);  
}

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.modalInstance) {
      this.modalInstance.dispose();
    }
  }



  // Chargement des animaux
  loadAnimals() {
    this.animalService.ListeAnimaux().subscribe({
      next: (result: any) => {
        this.animalArray = result.data || [];
        this.isResultLoaded = true;
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.animalArray = [];
        this.isResultLoaded = true;
      }
    });
  }
  
 
  RecupereData(data: any) {
    this.animalId = data.animalId;
    this.type = data.type;
    this.race = data.race;
    this.dateNaissanceInput = new Date(data.dateNaissance).toISOString().split('T')[0];
    this.sexe = data.sexe;
    this.statut = data.statut;
  
    this.openModal(); // Pour ouvrir la modale de mise à jour directement
  }

  supprimerAnimal() {
    if (!this.animalASupprimerId || isNaN(this.animalASupprimerId)) {
      console.error("Numéro de l'animal invalide :", this.animalASupprimerId);
      return;
    }
  
    console.log("Suppression de l'animal avec numéro :", this.animalASupprimerId);
  
    this.http.delete("http://localhost:5555/animal/suppression/" + this.animalASupprimerId)
      .subscribe({
        next: (result: any) => {
          console.log("Animal supprimé");
          
          this.animalService.notifyRefresh();
        },
        error: (err) => {
          console.error("Erreur lors de la suppression :", err);
        },
        complete: () => {
          if (this.confirmDeleteModalInstance) {
            this.confirmDeleteModalInstance.hide();
            this.showSuccessMessage('animal supprimée avec succès');
            this.getStatistiques();
          }
          this.animalASupprimerId = null;
        }
      });
  }
  




 // Modifiez la fonction de recherche
 rechercherAnimaux() {
  const typeInput = this.removeAccents(this.searchCriteria.type.trim().toLowerCase());
  const statutInput = this.removeAccents(this.searchCriteria.statut.trim().toLowerCase());

  // Aucun critère -> on recharge tous les animaux
  if (!typeInput && !statutInput) {
    this.loadAnimals();
    return;
  }

  this.http.get("http://localhost:5555/animal/recherche").subscribe({
    next: (result: any) => {
      const animaux = result.data || [];

      // Filtrage local avec normalisation sans accent
      this.animalArray = animaux.filter((animal: any) => {
        const animalType = this.removeAccents(animal.type.toLowerCase());
        const animalStatut = this.removeAccents(animal.statut.toLowerCase());

        const matchType = typeInput ? animalType.includes(typeInput) : true;
        const matchStatut = statutInput ? animalStatut.includes(statutInput) : true;

        return matchType && matchStatut;
      });

      if (this.animalArray.length === 0 && (this.searchCriteria.statut || this.searchCriteria.type)) {
        this.showAlert('Aucun animal trouvé pour ce critère', 'info');
      }
      this.isResultLoaded = true;
    },
    error: (error) => {
      console.error("Erreur lors de la recherche :", error);
      alert("Erreur lors de la recherche");
      this.isResultLoaded = true;
    }
  });
}
removeAccents(str: string): string {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
onSearchInputChange() {
  if (!this.searchCriteria.type && !this.searchCriteria.statut) {
    this.loadAnimals(); // recharge tous les animaux
  } else {
    this.rechercherAnimaux(); // filtre si champ rempli
  }
}
// Méthode showAlert pour afficher un message dans la vue
showAlert(message: string, type: 'info' | 'error' | 'success') {
  const alertBox = document.createElement('div');
  alertBox.classList.add('alert');
  alertBox.classList.add(`alert-${type}`);
  alertBox.textContent = message;

  // Ajoute l'alerte dans un conteneur d'alertes
  const alertContainer = document.getElementById('alertContainer');
  if (alertContainer) {
    alertContainer.appendChild(alertBox);

    // Disparition automatique après 3 secondes
    setTimeout(() => {
      alertContainer.removeChild(alertBox);
    }, 3000);
  }
}


//Ajout 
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
  this.openModal()
  if (!this.animalForm || !this.animalForm.valid) {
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
            
            this.showSuccessMessage("Modification d'un animal réussie");
            this.closeModal();
            this.animalService.notifyRefresh(); // Recharge la liste
            this.getStatistiques();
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
            this.showSuccessMessage("Ajout d'un animal réussi")
            this.resetForm();
            this.closeModal();
            this.animalService.notifyRefresh(); // Recharge la liste
            this.getStatistiques();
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

//message de succès

showSuccessMessage(message: string): void {
  this.successMessage = message;
  
  // Si la modal n'est pas encore initialisée, on l'initialise
  if (!this.successModalInstance && this.successModal) {
    this.successModalInstance = new bootstrap.Modal(this.successModal.nativeElement);
  }
  
  // On vérifie à nouveau avant d'appeler show()
  if (this.successModalInstance) {
    this.successModalInstance.show();
  } else {
    console.error('La modal de succès n\'a pas pu être initialisée');
    alert(message); // Fallback si la modal ne fonctionne pas
  }
}
closeSuccessModal(): void {
  if (this.successModalInstance) {
    this.successModalInstance.hide();
  }

  // Nettoyage manuel du backdrop s’il reste
  const backdrop = document.querySelector('.modal-backdrop');
  if (backdrop) {
    backdrop.remove();
  }

  document.body.classList.remove('modal-open');
}

//confirmation suppression 
ouvrirConfirmationSuppression(animalId: number) {
  this.animalASupprimerId = animalId;
  if (this.confirmDeleteModalInstance) {
    this.confirmDeleteModalInstance.show();
  }
}



//Charger statistiques 
getStatistiques(): void {
  this.http.get<any>('http://localhost:5555/animal/stats')
    .subscribe({
      next: (response) => {
        if (response.status) {
          this.stats = response.data; // Assure-toi que `stats` est bien défini dans le composant
          console.log("Statistiques chargées :", this.stats);
        }
      },
      error: (error) => {
        console.error("Erreur lors du chargement des statistiques", error);
      }
    });
}







}







