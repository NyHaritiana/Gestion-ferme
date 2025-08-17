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
import { MouvementStock, OperationType } from './mouvement-stock.model';
import { StockActuel } from './stock-actuel.model';
import { StockService } from './stock.service';
declare var bootstrap: any;

@Component({
  selector: 'app-stock',
  templateUrl: './stock.component.html',
  standalone: true,
  imports: [CommonModule, NgxPaginationModule, FormsModule, RouterLink],
  styleUrls: ['./stock.component.scss']
})
export class StockComponent implements OnInit {
  stocks: MouvementStock[] = [];
 
  stockActuel: StockActuel[] = [];
  @ViewChild('formModal') formModal!: ElementRef;
  @ViewChild('animalForm') animalForm!: NgForm;
  @ViewChild('successModal') successModal!: ElementRef;
  @ViewChild('confirmDeleteModal') confirmDeleteModal!: ElementRef;
  @ViewChild('alimentForm') alimentForm!: NgForm;

  nom = '';
  unite = '';
  prix_unitaire: number | null = null;
  quantite: number | null = null;
  motif = '';
  alimentId: number | null = null;
  stockId: number | null = null;

confirmDeleteModalInstance: any;
alimentASupprimerId: number | null = null;
successModalInstance: any;
successMessage: string = ''
currentPage: number = 1;
itemsPerPage: number = 5;
  searchTermAliment = '';
  aliments: any[] = [];
  p: number = 1;
  modeEdition: boolean = false;
  key: string = 'nom'; // tri par défaut sur 'nom'
  modalInstance: any;
  searchCriteria = { nom: '' };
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
private stockService: StockService,
        private http: HttpClient

  ) {}

  ngOnInit(): void {
    this.fetchStockActuel();
    this.getAliments();
    this.getAlimentsAvecStock();
  }
  getAlimentsAvecStock() {
    this.http.get<any[]>("http://localhost:5555/aliment/getAlimentsAvecStock")
      .subscribe(data => {
        this.alimentsAvecStock = data;
      });
  }
  fetchStockActuel(): void {
    this.http.get<any[]>(`${this.apiUrl}/stockActuel`)
      .subscribe({
        next: (data) => {
          this.stockActuel = data;
          // Formatage des nombres si nécessaire
          this.stockActuel.forEach(item => {
            item.valeur_stock = Number(item.valeur_stock);
            item.quantite = Number(item.quantite);
          });
        },
        error: (err) => {
          console.error('Erreur lors du chargement du stock:', err);
          // Gérer l'erreur (message à l'utilisateur)
        }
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
    getAliments(): void {
      this.alimentService.getAliments().subscribe({
        next: (data) => (this.aliments = data),
        error: (err) => console.error('Erreur lors du chargement des aliments', err),
      });
    }
    ajouterAliment() {
      // Déplacer la vérification du formulaire avant l'ouverture du modal
      if (!this.alimentForm || !this.alimentForm.valid) {
        alert('Veuillez remplir tous les champs correctement.');
        return;
      }
    
      const bodyData = {
        aliment_id: this.alimentId,
        quantite: this.quantite ?? 0,
        operation_type: "entree",
        motif: this.motif || "Approvisionnement"
      };
      console.log('bodyData envoyé :', bodyData);
    
      if (this.modeEdition && this.stockId) {
        // Modification du stock existant
        this.http.put(`http://localhost:5555/stockAliments/modifierStock/${this.stockId}`, bodyData)
          .subscribe({
            next: (res: any) => {
              this.showSuccessMessage("Stock modifié avec succès");
              this.resetForm();
              this.closeModal();
              this.fetchStockActuel();
              this.alimentService?.notifyRefresh?.();
            },
            error: (err) => {
              console.error('Erreur lors de la modification du stock :', err);
              // Affichage plus détaillé de l'erreur
              alert(`Erreur serveur: ${err.status} - ${err.error?.message || 'Veuillez vérifier les données envoyées'}`);
            }
          });
      } else {
        // Ajout d'un nouveau stock (inchangé)
        this.http.post("http://localhost:5555/stockAliments/ajoutStock", bodyData)
          .subscribe({
            next: (res: any) => {
              this.showSuccessMessage("Stock ajouté avec succès");
              this.resetForm();
              this.closeModal();
              this.fetchStockActuel();
              this.alimentService?.notifyRefresh?.();
            },
          
          });
      }
    }
     Supprimer(){
      
     }
    ouvrirConfirmationSuppression(id: number) {
      this.alimentASupprimerId = id;
      if (this.confirmDeleteModalInstance) {
        this.confirmDeleteModalInstance.show();
      }

    }
    
    onModifier(stock: any) {
      this.alimentId = stock.aliment_id ?? stock.id;
      this.quantite = stock.quantite;
      this.motif = stock.motif || "Approvisionnement";
      this.stockId = stock.id; 
      this.modeEdition = true;
      this.openModal();
    }
    
    
    resetForm() {
      this.modeEdition = false;
      this.alimentId = null;
      this.quantite = null;
      this.motif = '';
      operation_type: 'entrée'
    }
   // Ajoutez cette méthode pour détecter les changements dans la recherche
onSearchInputChange(): void {
  const nom = this.searchCriteria.nom?.trim();
  
  if (!nom) {
    this.fetchStockActuel(); // Réinitialise le tableau si le champ est vide
  }
}

// Modifiez la méthode rechercherStock()
rechercherStock() {
  const nomInput = this.searchCriteria.nom?.trim();
  
  // Si le champ est vide, recharge tout le stock
  if (!nomInput) {
    this.fetchStockActuel();
    return;
  }


  // Utilisez les paramètres HTTP au lieu d'encoder dans l'URL
  this.http.get("http://localhost:5555/stockAliments/searchStock", {
    params: { search: nomInput }
  }).subscribe({
    next: (result: any) => {
      this.stockActuel = result || []; // Adapté à la nouvelle réponse du backend
      
      if (this.stockActuel.length === 0) {
        this.showAlert('Aucun stock trouvé pour ce critère', 'info');
      }
    },
    error: (error) => {
      console.error("Erreur lors de la recherche du stock :", error);
      this.showAlert('Erreur lors de la recherche', 'error');
    }
  });
}
  }