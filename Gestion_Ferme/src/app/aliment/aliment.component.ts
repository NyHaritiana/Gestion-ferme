import { Component, ViewChild, ElementRef, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { AlimentService } from './aliment.service';
import { AlimentAppService } from './aliment-app.service';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { Aliment } from './aliment.model';
import { AlimentAjout } from './alimentAjout';
import { RouterLink } from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import { Subscription } from 'rxjs';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

declare var bootstrap: any;
@Component({
  selector: 'app-aliment',
  templateUrl: './aliment.component.html',
  standalone: true,
  imports: [CommonModule, NgxPaginationModule, FormsModule, RouterLink],
  styleUrls: ['./aliment.component.scss']
})
export class AlimentComponent implements OnInit {
  @ViewChild('formModal') formModal!: ElementRef;
  @ViewChild('animalForm') animalForm!: NgForm;
  @ViewChild('successModal') successModal!: ElementRef;
  @ViewChild('confirmDeleteModal') confirmDeleteModal!: ElementRef;
  @ViewChild('alimentForm') alimentForm!: NgForm;
  isModalOpen: boolean = false;
  private searchTimeout: any;
  nom = '';
  unite = '';
  prix_unitaire: number | null = null;
  alimentId: number | null = null;
confirmDeleteModalInstance: any;
alimentASupprimerId: number | null = null;
successModalInstance: any;
successMessage: string = ''
currentPage: number = 1;
itemsPerPage: number = 5;
  searchTermAliment = '';
  aliments: any[] = [];
  p: number = 1;
  reverse: boolean = false;
  key: string = 'nom'; // tri par défaut sur 'nom'
  modalInstance: any;
  searchCriteria = { nom: '' };
searchInput: string = '';

  isResultLoaded = false;
  isUpdateFormActive = false;
  private subscription!: Subscription;
  dateNaissanceInput: string = new Date().toISOString().split('T')[0];
  maxDate: string = new Date().toISOString().split('T')[0];
 
  constructor(public alimentAppService: AlimentAppService,
    private route: ActivatedRoute,
        private router: Router,
        private alimentService: AlimentService,
        private http: HttpClient

  ) {}

  ngOnInit(): void {
    this.getAliments();
  }
  getAliments(): void {
    this.alimentService.getAliments().subscribe({
      next: (data) => (this.aliments = data),
      error: (err) => console.error('Erreur lors du chargement des aliments', err),
    });
  }
  
  searchAliments(): void {
    this.alimentService.searchAliments(this.searchTermAliment);
  }
  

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
  onSupprimer(id: number) {
    // logique de confirmation puis suppression
    this.alimentService.deleteAliment(id).subscribe({
      next: () => {
        this.aliments = this.aliments.filter(a => a.id !== id);
      },
      error: err => console.error('Erreur lors de la suppression', err)
    });
  }
  openModal() {
    this.isModalOpen = true;
  }
  
  closeModal() {
    this.isModalOpen = false;
    this.resetForm();
  }
  
  onModifier(aliment: any) {
    this.alimentId = aliment.id;
    this.nom = aliment.nom;
    this.unite = aliment.unite;
    this.prix_unitaire = aliment.prix_unitaire;
    this.openModal(); // Utilisez la méthode openModal()
  }
  ngAfterViewInit(): void {
    if (this.formModal) {
      this.modalInstance = new bootstrap.Modal(this.formModal.nativeElement, {
        backdrop: false, // Désactive le backdrop de Bootstrap
        keyboard: true   // Permet de fermer avec ESC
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
  }
  
  removeAccents(str: string): string {
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
    ngOnDestroy(): void {
      if (this.subscription) {
        this.subscription.unsubscribe();
      }
      if (this.modalInstance) {
        this.modalInstance.dispose();
      }
    }
   
 
    showAlert(message: string, type: 'info' | 'error' | 'success'| 'danger') {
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
    ajouterAliment() {
      if (!this.alimentForm || !this.alimentForm.valid) {
        alert('Veuillez remplir tous les champs correctement.');
        return;
      }
    
      const bodyData = {
        nom: this.nom,
        unite: this.unite,
        prix_unitaire: this.prix_unitaire
      };
    
      if (this.alimentId) {
        this.http.patch(`http://localhost:5555/aliment/update/${this.alimentId}`, bodyData)
          .subscribe({
            next: (res: any) => {
              this.showSuccessMessage("Aliment modifié avec succcès");
              this.closeModal();
              this.getAliments();
            },
            error: (err) => {
              console.error('Erreur:', err);
              alert(`Erreur: ${err.error?.message || err.message}`);
            }
          });
      } else {
        // Ajout
        this.http.post("http://localhost:5555/aliment/ajoutAliment", bodyData)
          .subscribe({
            next: (res: any) => {
              if (res.action === 'create') {
                this.showSuccessMessage("Aliment ajouté avec succès");
              } else if (res.action === 'update') {
                this.showSuccessMessage("Aliment  à jour avec succès");
              }
              this.resetForm();
              this.closeModal();
              this.getAliments();
              
              this.alimentService?.notifyRefresh?.(); // Optionnel
            },
            error: (err) => {
              console.error('Erreur d’ajout:', err);
              alert(`Erreur: ${err.error?.message || err.message}`);
            }
          });
      }
    }
    
  ouvrirConfirmationSuppression(id: number) {
  this.alimentASupprimerId = id;
  
  if (!this.confirmDeleteModalInstance && this.confirmDeleteModal) {
    this.confirmDeleteModalInstance = new bootstrap.Modal(
      this.confirmDeleteModal.nativeElement, 
      {
        backdrop: true,
        keyboard: true
      }
    );
  }
  
  if (this.confirmDeleteModalInstance) {
    this.confirmDeleteModalInstance.show();
  }
}
    
 
    
    resetForm() {
      this.nom = '';
      this.unite = '';
      this.prix_unitaire = null;
      
      
      this.alimentId = null;
      this.alimentForm.resetForm();
    }
   Supprimer() {
  if (!this.alimentASupprimerId || isNaN(Number(this.alimentASupprimerId))) {
    console.error("ID invalide:", this.alimentASupprimerId);
    this.showAlert('ID d\'aliment invalide', 'danger');
    return;
  }

  this.http.delete(`http://localhost:5555/aliment/delete/${this.alimentASupprimerId}`)
    .subscribe({
      next: (result: any) => {
        console.log("Suppression réussie:", result);
        this.showSuccessMessage('Aliment supprimé avec succès ✅');
        this.getAliments(); // Rafraîchit la liste
        this.closeDeleteModal();
      },
      error: (err) => {
        console.error("Erreur suppression:", err);
        let errorMsg = "Erreur lors de la suppression";
        
        if (err.status === 404) {
          errorMsg = "Aliment non trouvé";
        } else if (err.status === 500) {
          errorMsg = "Erreur serveur - contactez l'administrateur";
        }
        
        this.showAlert(errorMsg, 'danger');
        this.closeDeleteModal();
      }
    });
}

closeDeleteModal() {
  if (this.confirmDeleteModalInstance) {
    this.confirmDeleteModalInstance.hide();
  }
  this.alimentASupprimerId = null;
}




rechercherAliments() {
  // Annule le précédent timeout s'il existe
  if (this.searchTimeout) {
    clearTimeout(this.searchTimeout);
  }

  // Met en place un nouveau timeout (300ms de délai)
  this.searchTimeout = setTimeout(() => {
    const nomInput = this.searchCriteria.nom?.trim().toLowerCase();
    
    if (!nomInput) {
      this.chargerTousLesAliments();
      return;
    }
    
    this.http.get("http://localhost:5555/aliment/searchaliments", {
      params: { search: nomInput }
    }).subscribe({
      next: (result: any) => {
        this.aliments = result || [];
        
        if (this.aliments.length === 0) {
          this.showAlert('Aucun aliment trouvé avec ce critère', 'info');
        }
      },
      error: (error) => {
        console.error("Erreur lors de la recherche :", error);
        this.showAlert('Erreur lors de la recherche', 'danger');
      }
    });
  }, 300); // Délai de 300ms avant l'exécution
}

// La méthode chargerTousLesAliments reste inchangée
chargerTousLesAliments(): void {
  this.http.get('http://localhost:5555/getAliments')
    .subscribe({
      next: (data: any) => {
        this.aliments = data;
      },
      error: (err) => {
        console.error("Erreur:", err);
      }
    });
}
    onSearchInputChange(): void {
      const nom = this.searchCriteria.nom?.trim();
      
      if (!nom) {
          this.getAliments(); // Utilisez la méthode existante qui charge tous les aliments
      }
  }
    
    
    
  
    
  }