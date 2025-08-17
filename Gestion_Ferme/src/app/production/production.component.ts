import { Component, ViewChild, ElementRef, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RouterLink } from '@angular/router';

import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import { ProductionService } from './ProductionService';

declare var bootstrap: any;

@Component({
  standalone: true,
  selector: 'app-production',
  imports: [FormsModule, CommonModule, RouterModule, RouterLink, NgxPaginationModule],
  templateUrl: './production.component.html',
  styleUrls: ['./production.component.css']
})
export class ProductionComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('formModal') formModal!: ElementRef;
  @ViewChild('productionForm') productionForm!: NgForm;
  @ViewChild('successModal') successModal!: ElementRef;
  @ViewChild('confirmDeleteModal') confirmDeleteModal!: ElementRef;
  
  confirmDeleteModalInstance: any;
  productionASupprimerId: number | null = null;
  successModalInstance: any;
  successMessage: string = '';
  modalInstance: any;
  searchCriteria = { type_produit: '', date: '' };

  productionArray: any[] = [];
  isResultLoaded = false;
  private subscription!: Subscription;

  productionId!: number | undefined;
  type_produit: string = "";
  quantite: number = 0;
  unite: string = "";
  dateInput: string = new Date().toISOString().split('T')[0];
  maxDate: string = new Date().toISOString().split('T')[0];
  
  currentPage: number = 1;
  itemsPerPage: number = 5;
  stats: any[] = [];
  montantTotalGlobal: number = 0;

  constructor(private http: HttpClient, private router: Router, private productionService:ProductionService) {}
  ngOnInit(): void {
    this.loadProductions();
  
    // Abonnement aux stats mises à jour
    this.productionService.currentStats$.subscribe(stats => {
      this.stats = stats;
    });
  
    // Abonnement aux demandes de rafraîchissement
    this.productionService.refreshStats$.subscribe(shouldRefresh => {
      if (shouldRefresh) {
        this.loadStats();
      }
    });
  
    // Chargement initial
    this.loadStats();
  }
  
  loadStats() {
    this.productionService.loadProductionStats().subscribe({
      next: (stats) => {
        this.stats = stats;
        this.productionService.updateProductionStats(stats);
      },
      error: (err) => {
        console.error('Erreur chargement stats:', err);
        this.stats = [];
      }
    });
  }
  
   
    
 

  openModal() {
    if (this.modalInstance) {
      const modalElement = this.formModal.nativeElement;
      modalElement.style.backgroundColor = 'transparent';
      modalElement.style.pointerEvents = 'none';
      
      const modalContent = modalElement.querySelector('.modal-dialog');
      if (modalContent) {
        modalContent.style.pointerEvents = 'auto';
      }
      
      this.modalInstance.show();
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

    
  if (this.confirmDeleteModal) {
    this.confirmDeleteModalInstance = new bootstrap.Modal(this.confirmDeleteModal.nativeElement, {
      backdrop: false, // Changé à true pour un meilleur UX
      keyboard: true
    });
  }
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.modalInstance) {
      this.modalInstance.dispose();
    }
  }
   
  loadProductions() {
    this.productionService.listeProductions().subscribe({
      next: (result: any) => {
        this.productionArray = result.data || [];
        this.isResultLoaded = true;
        this.loadStats(); 
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.productionArray = [];
        this.isResultLoaded = true;
      }
    });
  }


  

  RecupereData(data: any) {
    this.productionId = data.id;
    this.type_produit = data.type_produit;
    this.quantite = data.quantite;
    this.unite = data.unite;
    
      // Correction du décalage de date
  const dateFromAPI = new Date(data.date);
  dateFromAPI.setDate(dateFromAPI.getDate() + 1); // Ajoute 1 jour pour compenser
  this.dateInput = dateFromAPI.toISOString().split('T')[0];
    this.openModal();
  }

  supprimerProduction() {
    if (!this.productionASupprimerId || isNaN(this.productionASupprimerId)) {
      console.error("ID de production invalide :", this.productionASupprimerId);
      return;
    }
  
    this.http.delete("http://localhost:5555/production/suppression/" + this.productionASupprimerId)
      .subscribe({
        next: (result: any) => {
          this.loadProductions();
          this.showSuccessMessage('Production supprimée avec succès ✅'); // Déplacer ici
          this.confirmDeleteModalInstance?.hide(); // Fermer la modal ici
        },
        error: (err) => {
          console.error("Erreur lors de la suppression :", err);
          this.confirmDeleteModalInstance?.hide(); // Fermer la modal en cas d'erreur
        },
        complete: () => {
          this.productionASupprimerId = null; // Reset l'ID
        }
      });
  }
  onDateKeydown(event: KeyboardEvent) {
    // Autoriser uniquement chiffres, slash et touches de contrôle
    if (!/[0-9\/]/.test(event.key) && 
        !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)) {
      event.preventDefault();
    }
  }
 // Dans votre composant
 formatDateInput(event: any) {
  let value = event.target.value;
  
  // Auto-format pour date complète après 2 chiffres (JJ/)
  if (/^\d{2}$/.test(value)) {
      this.searchCriteria.date = value + '/';
  }
  // Auto-format pour date complète après 5 chiffres (JJ/MM/)
  else if (/^\d{2}\/\d{2}$/.test(value)) {
      this.searchCriteria.date = value + '/';
  }
}

validateDate(date: string): boolean {
  // Valide 2025 ou 24/04/2025
  return /^(\d{4}|\d{2}\/\d{2}\/\d{4})$/.test(date);
}
onFormSubmit(event: Event) {
  event.preventDefault(); // ⛔ empêche le comportement par défaut du submit (important)
  this.rechercherProductions();
}

rechercherProductions() {
  const typeInput = this.removeAccents((this.searchCriteria.type_produit || '').trim().toLowerCase());
  const dateInput = this.removeAccents((this.searchCriteria.date || '').trim().toLowerCase());

  // Aucun critère -> on recharge tout
  if (!typeInput && !dateInput) {
    this.loadProductions();
    return;
  }

  this.http.get("http://localhost:5555/production/liste").subscribe({
    next: (result: any) => {
      const productions = result.data || [];

      this.productionArray = productions.filter((prod: any) => {
        const prodType = this.removeAccents((prod.type_produit || '').toLowerCase());
        const prodDate = this.removeAccents((prod.date || '').toLowerCase());

        const matchType = typeInput ? prodType.includes(typeInput) : true;
        const matchDate = dateInput ? prodDate.includes(dateInput) : true;

        return matchType && matchDate;
      });

      if (this.productionArray.length === 0 && (this.searchCriteria.type_produit || this.searchCriteria.date)) {
        this.showAlert('Aucun produit trouvé pour ce critère', 'info');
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



removeAccents(str: string): string {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}


onSearchInputChange() {
  const type = this.searchCriteria.type_produit?.trim();
  const date = this.searchCriteria.date?.trim();

  if (!type && !date) {
    this.loadProductions();
  } else {
    this.rechercherProductions();
  }
}


  ajout_Production() {
    if (!this.productionForm || !this.productionForm.valid) {
      alert('Veuillez remplir tous les champs correctement');
      return;
    }

    const bodyData = {
      type_produit: this.type_produit,
      quantite: this.quantite,
      unite: this.unite,
      date: this.dateInput
    };

    if (this.productionId) {
      // Modification
      this.http.put(`http://localhost:5555/production/update/${this.productionId}`, bodyData)
        .subscribe({
          next: (res: any) => {
            if (res.status) {
              this.showSuccessMessage("Modification de production réussie");
              this.closeModal();
              this.loadProductions();
            
            }
          },
          error: (err) => {
            console.error('Erreur de modification:', err);
            alert(`Erreur: ${err.error?.message || err.message}`);
          }
        });
    } else {
      // Ajout
      this.http.post("http://localhost:5555/production/ajout", bodyData)
        .subscribe({
          next: (res: any) => {
            if (res.status) {
              this.showSuccessMessage("Ajout de production réussi");
              this.resetForm();
              this.closeModal();
               this.loadProductions();
             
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
    this.productionForm.resetForm();
    this.dateInput = new Date().toISOString().split('T')[0];
    this.type_produit = "";
    this.quantite = 0;
    this.unite = "";
  }

  showSuccessMessage(message: string): void {
    this.successMessage = message;
    if (!this.successModalInstance && this.successModal) {
      this.successModalInstance = new bootstrap.Modal(this.successModal.nativeElement);
    }
    if (this.successModalInstance) {
      this.successModalInstance.show();
    } else {
      console.error('La modal de succès n\'a pas pu être initialisée');
      alert(message);
    }
  }

  closeSuccessModal(): void {
    if (this.successModalInstance) {
      this.successModalInstance.hide();
    }
    const backdrop = document.querySelector('.modal-backdrop');
    if (backdrop) {
      backdrop.remove();
    }
    document.body.classList.remove('modal-open');
  }

  ouvrirConfirmationSuppression(productionId: number) {
    this.productionASupprimerId = productionId;
    if (this.confirmDeleteModalInstance) {
      this.confirmDeleteModalInstance.show();
    }
  }


}