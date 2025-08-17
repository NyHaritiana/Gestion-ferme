import { Component, ViewChild, ElementRef, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { Aliment } from '../aliment/aliment.model';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { RouterLink } from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import { Subscription } from 'rxjs';
import { FormsModule, NgForm } from '@angular/forms';
import { AlimentAppService } from '../aliment/aliment-app.service';
import { AlimentService } from '../aliment/aliment.service';
import { HttpClient } from '@angular/common/http';
import { NgbDate } from '@ng-bootstrap/ng-bootstrap';
declare var bootstrap: any;

@Component({
  selector: 'app-ration',
  templateUrl: './ration.component.html',
  standalone: true,
  imports: [CommonModule, NgxPaginationModule, FormsModule, RouterLink],
  styleUrls: ['./ration.component.scss']
})
export class RationComponent implements OnInit {
  
 
  
  @ViewChild('formModal') formModal!: ElementRef;
  @ViewChild('animalForm') animalForm!: NgForm;
  @ViewChild('successModal') successModal!: ElementRef;
  @ViewChild('confirmDeleteModal') confirmDeleteModal!: ElementRef;
  @ViewChild('alimentForm') alimentForm!: NgForm;
  
  alimentSelectionne: any = null;
   erreurStock: string | null = null;
rations: any[] =[];
  animaux: any[] = [];
  aliments: any[] = [];
  type_animal_id: number | null = null;
  aliment_id: number | null = null;
  quantite_consommee: number | null = null;
  date_consommation: string = new Date().toISOString().split('T')[0];
  rationId: number | null = null;

confirmDeleteModalInstance: any;
rationASupprimerId: number | null = null;
successModalInstance: any;
successMessage: string = ''
currentPage: number = 1;
itemsPerPage: number = 5;
  searchTermAliment = '';
  
  p: number = 1;
  modeEdition: boolean = false;
  key: string = 'nom'; // tri par défaut sur 'nom'
  modalInstance: any;
  searchCriteria = { aliment_nom: '', date: ''};
searchInput: string = '';
apiUrl='http://localhost:5555/stockAliments'; 
  isResultLoaded = false;
  isUpdateFormActive = false;
  private subscription!: Subscription;
  dateNaissanceInput: string = new Date().toISOString().split('T')[0];
  maxDate: string = new Date().toISOString().split('T')[0];
  alimentsAvecStock: any[] = [];
  constructor(public alimentAppService: AlimentAppService,
    private route: ActivatedRoute,
        private router: Router,
        private alimentService: AlimentService,
        private http: HttpClient

  ) {}

  ngOnInit(): void {
    this.getAliments();
    this.getAlimentsAvecStock();
    this.loadAliments();
    this.loadAnimaux();
    this.getRations();
  }
  getAlimentsAvecStock() {
    this.http.get<any[]>("http://localhost:5555/aliment/getAlimentsAvecStock")
      .subscribe(data => {
        this.alimentsAvecStock = data;
      });
  }
  loadAnimaux(): void {
    this.http.get<any[]>('http://localhost:5555/aliment/getAnimaux')
      .subscribe(data => {
        this.animaux = data.filter(animal => animal.statut === 'Vivant');
      });
  }

  loadAliments(): void {
    this.http.get<any[]>('http://localhost:5555/aliment/getAliments')
      .subscribe(data => {
        this.aliments = data;
      });
  }

   getRations(){
    fetch('http://localhost:5555/ration/getRations') // Remplace par l'URL de ton API
      .then(response => response.json())
      .then(data => {
        this.rations = data; 
        console.log('Ration', this.rations);// Assigner les données récupérées à la variable rations
      })
      .catch(error => {
        console.error('Erreur lors de la récupération des rations:', error);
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
    this.resetForm();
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
  ajouterAliment(){

  }
  
  onModifier(ration: any) {
    this.rationId = ration.id; // ID de la ration à modifier
    this.type_animal_id = ration.type_animal_id;
    this.aliment_id = ration.aliment_id;
    this.quantite_consommee = ration.quantite_consommee;
    this.modeEdition = true;
    this.openModal();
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
   
 
    showAlert(message: string, type: 'info' | 'error' | 'success'| 'danger' |'warning') {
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
    getAliments(): void {
      this.alimentService.getAliments().subscribe({
        next: (data) => (this.aliments = data),
        error: (err) => console.error('Erreur lors du chargement des aliments', err),
      });
    }
   
     
    ouvrirConfirmationSuppression(id: number) {
      this.rationASupprimerId = id;
      if (this.confirmDeleteModalInstance) {
        this.confirmDeleteModalInstance.show();
      }
    }
    ajouterRation() {
         this.openModal();
      this.verifierStockDisponible(); // Vérification côté client d'abord
  
      if (this.erreurStock) {
        alert(this.erreurStock); // Affiche l'erreur si elle existe
        return;
      }
      if (!this.alimentForm || !this.alimentForm.valid) {
        alert('Veuillez remplir tous les champs correctement.');
        return;
      }
    
      if (!this.alimentForm || !this.alimentForm.valid) {
        alert('Veuillez remplir tous les champs correctement.');
        return;
      }
    
      const bodyData = {
        type_animal_id: this.type_animal_id,
        aliment_id: this.aliment_id,
        quantite_consommee: this.quantite_consommee ?? 0,
        
      };
    
      if (this.modeEdition && this.rationId) {
        // 🔄 Modification d'une ration existante
       // Modification
this.http.patch(`http://localhost:5555/ration/update/${this.rationId}`, bodyData)

          .subscribe({
            next: (res: any) => {
              this.showSuccessMessage("Ration modifié avec succès");
              this.resetForm();
              this.closeModal();
              this.getRations();
              this.getAlimentsAvecStock();

              this.alimentService?.notifyRefresh?.();
              this.resetForm()
            },
            error: (err) => {
              console.error('Erreur lors de la modification de la ration:', err);
              alert(`Erreur: ${err.error?.message || err.message}`);
            }
          });
      } else {
        // ➕ Ajout d'une nouvelle ration
        this.http.post("http://localhost:5555/ration/ajoutRation", bodyData)
          .subscribe({
            next: (res: any) => {
              this.showSuccessMessage("Ration ajoutée avec succès");
              this.resetForm();
              this.closeModal();
              this.getRations();
              this.getAlimentsAvecStock();

              this.alimentService?.notifyRefresh?.();
              this.resetForm();
            },
            error: (err) => {
              console.error('Erreur lors de l\'ajout de la ration:', err);
              if (err.status === 400 && err.error.message.includes('Stock insuffisant')) {
                alert(`Erreur: ${err.error.message}`);
              } else {
                alert(`Erreur: ${err.error?.message || err.message}`);
              }
            }
          });
      }
    }
    supprimerRation() {
    if (!this.rationASupprimerId || isNaN(this.rationASupprimerId)) {
        console.error("ID de ration invalide");
        return;
    }

    console.log("Tentative de suppression de la ration ID:", this.rationASupprimerId);

    this.http.delete(`http://localhost:5555/ration/delete/${this.rationASupprimerId}`)
        .subscribe({
            next: (result: any) => {
                console.log("Succès:", result);
                this.getRations();
                 this.showSuccessMessage('Ration supprimé avec succès ✅');
                if (this.confirmDeleteModalInstance) {
                    this.confirmDeleteModalInstance.hide();
                }
            },
            error: (err) => {
                console.error("Erreur complète:", err);
                if (err.error) {
                    console.error("Détails serveur:", err.error);
                }
            }
        });
}
    
    resetForm() {
           this.type_animal_id = null;
           this.aliment_id = null;
           this.quantite_consommee = 0;
           this.rationId = null;
           this.alimentForm.resetForm();
    
    }
//Recherche 
   rechercherRations() {
    const params: any = {};
    
    if (this.searchCriteria.aliment_nom) {
        params.aliment_nom = this.searchCriteria.aliment_nom;
    }
    
    if (this.searchCriteria.date) {
        params.date = this.searchCriteria.date; // Format déjà YYYY-MM-DD
    }

    console.log("Envoi au backend:", params);

    this.http.get("http://localhost:5555/ration/SearchRations", { params }).subscribe({
        next: (result: any) => {
            console.log("Reçu du backend:", result);
            
            // Forçage de l'affichage (test seulement)
            this.rations = result.data || [];
            console.log("Données à afficher:", this.rations);
            
            if (this.rations.length === 0) {
                this.showAlert('Aucune ration trouvé pour ce critère', 'info');
            }
        },
        error: (error) => {
            console.error("Erreur directe:", error);
            this.showAlert('Échec technique', 'danger');
        }
    });
}
  onSearchInputChange(): void {
    if (!this.searchCriteria.aliment_nom && !this.searchCriteria.date) {
      this.getRations(); // recharge toutes les données
    }
  }
   // Vérifie le stock en temps réel
    verifierStockDisponible() {
      console.log('Aliment ID:', this.aliment_id, typeof this.aliment_id);
      console.log('Aliments disponibles:', this.alimentsAvecStock);
    
      if (!this.aliment_id) {
        this.erreurStock = 'Veuillez sélectionner un aliment';
        return;
      }
    
      // Conversion en number pour la comparaison
      const alimentIdNum = Number(this.aliment_id);
      this.alimentSelectionne = this.alimentsAvecStock.find(a => a.id === alimentIdNum);
    
      console.log('Aliment sélectionné:', this.alimentSelectionne);
    
      if (!this.alimentSelectionne) {
        this.erreurStock = 'Aliment non trouvé';
        return;
      }
    
      if (!this.quantite_consommee || this.quantite_consommee <= 0) {
        this.erreurStock = 'La quantité doit être supérieure à 0';
        return;
      }
    
      if (this.quantite_consommee > this.alimentSelectionne.stock) {
        this.erreurStock = `Stock insuffisant (${this.alimentSelectionne.stock} ${this.alimentSelectionne.unite} disponible, ${this.quantite_consommee} demandé)`;
      } else {
        this.erreurStock = null;
      }
    } 
  }