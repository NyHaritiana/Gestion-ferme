import { ProductionService } from './../production/ProductionService';

import { Component, ViewChild, ElementRef, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RouterLink } from '@angular/router';

import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import { VenteService } from './vente.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


declare var bootstrap: any;

@Component({
  standalone: true,
  selector: 'app-production',
  imports: [FormsModule, CommonModule, RouterModule, RouterLink, NgxPaginationModule],
  templateUrl: './vente.component.html',
  styleUrls: ['./vente.component.scss']
})
export class VenteComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('formModal') formModal!: ElementRef;
  @ViewChild('productionForm') productionForm!: NgForm;
  @ViewChild('successModal') successModal!: ElementRef;
  @ViewChild('confirmDeleteModal') confirmDeleteModal!: ElementRef;
  
  confirmDeleteModalInstance: any;
  venteASupprimerId: number | null = null;
  successModalInstance: any;
  successMessage: string = '';
  modalInstance: any;
  searchCriteria = { produit: '', date: '' };

  venteArray: any[] = [];
  ventes: any[] = [];
  isResultLoaded = false;
  private subscription!: Subscription;

  id!: number | undefined;
  produit: string = "";
  quantite: number = 0;
  unite: string = "";
  Prix_unitaire: number = 0;
  montant_total: number = 0;
  dateInput: string = new Date().toISOString().split('T')[0];
  maxDate: string = new Date().toISOString().split('T')[0];
  
  currentPage: number = 1;
  itemsPerPage: number = 5;
  stats: any[] = [];
  productionStats: any[] = [];
  montantTotalGlobal: number = 0;
  // Ajoutez cette propriété
showQuantityError: boolean = false;
isSubmitting : boolean = false;
originalQuantite: number = 0;

  constructor(private http: HttpClient, private router: Router, private venteService:VenteService, private productionService:ProductionService) {}

  ngOnInit(): void {
    this.loadVentes();
    this.loadStats();

    this.productionService.currentStats$.subscribe(stats => {
      this.stats = stats;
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

    setTimeout(() => {
      if (this.confirmDeleteModal) {
        this.confirmDeleteModalInstance = new bootstrap.Modal(this.confirmDeleteModal.nativeElement, {
          backdrop: false,
          keyboard: true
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
  getUniteAvecPluriel(produit: string, quantite: number): string {
    if (!produit || quantite === undefined || quantite === null) return '';
  
    const map: { [key: string]: [string, string] } = {
      'Oeuf': ['Oeuf', 'Oeufs'],
      'Viande de porc': ['Kilogramme', 'Kilogrammes'],
      'Lait': ['Litre', 'Litres']
    };
  
    const unites = map[produit];
    if (!unites) return ''; // produit non reconnu
  
    const [singulier, pluriel] = unites;
    return quantite > 1 ? pluriel : singulier;
  }
  
  
// charger les stats
loadStats() {

  
  this.http.get("http://localhost:5555/vente/stats")
    .subscribe({
      next: (result: any) => {
        if (result.status && result.data) {
          this.stats = result.data.stats.map((item: any) => ({
            produit: item.produit,
            quantite: item.total_quantite,
            unite: item.unite,
            montant_total: item.chiffre_affaire
          }));
          
          this.montantTotalGlobal = result.data.totalGlobal;

          this.stats = [];

result.data.stats.forEach((item: any) => {
  const existing = this.stats.find(s => s.produit.toLowerCase() === item.produit.toLowerCase());

  if (existing) {
    existing.quantite += item.total_quantite;
    existing.montant_total += item.chiffre_affaire;
  } else {
    this.stats.push({
      produit: item.produit,
      quantite: item.total_quantite,
      unite: item.unite,
      montant_total: item.chiffre_affaire
    });
  }
});
        }
      },
      error: (err) => {
        console.error('Erreur stats:', err);
      }
    });
}

// Méthode de formatage personnalisée sans pipe
formatNumber(value: number): string {
  return value.toLocaleString('fr-FR', { minimumFractionDigits: 0 });
}

getTotalCA(): number {
  return this.stats.reduce((total, stat) => total + (stat.quantite || 0), 0);
}


   
  loadVentes() {
    this.venteService.listeVentes().subscribe({
      next: (result: any) => {
        this.venteArray = result.data || [];
        this.isResultLoaded = true;
        this.loadStats();
       
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.venteArray = [];
        this.isResultLoaded = true;
      }
    });
  }

  //calculTotal
 /* calculerTotaux() {
    this.stats = [];
  
    const statsMap = new Map<string, { quantite: number, unite: string }>();
  
    for (const production of this.venteArray) {
      const typeProduit = production.type_produit;
      const quantite = production.quantite;
      const unite = production.unite;
  
      if (!statsMap.has(typeProduit)) {
        statsMap.set(typeProduit, { quantite: quantite, unite: unite });
      } else {
        const currentStat = statsMap.get(typeProduit)!;
        currentStat.quantite += quantite;
      }
    }
  
    this.stats = Array.from(statsMap.entries()).map(([type_produit, data]) => ({
      type_produit: type_produit,
      quantite: data.quantite,
      unite: data.unite
    }));
  }*/
  
   
    RecupereData(data: any) {
      this.id = data.id;
      this.produit = data.produit;
      this.quantite = data.quantite;
      this.originalQuantite = data.quantite; 
      this.unite = data.unite;
      this.Prix_unitaire = data.Prix_unitaire;
      this.montant_total = data.montant_total;
      
      // Formatage de la date
      const dateFromAPI = new Date(data.date);
      // Compensation du décalage de fuseau horaire si nécessaire
      this.dateInput = new Date(dateFromAPI.getTime() - (dateFromAPI.getTimezoneOffset() * 60000))
                        .toISOString()
                        .split('T')[0];
      
                        this.getAvailableQuantity(data.produit);
      this.openModal();
    }
    supprimerVente() {
      if (!this.venteASupprimerId) {
        console.error("ID de vente invalide");
        return;
      }
    
      this.http.delete(`http://localhost:5555/vente/suppression/${this.venteASupprimerId}`)
        .subscribe({
          next: (result: any) => {
            this.showSuccessMessage('Vente supprimée avec succès');
            this.loadVentes();
          },
          error: (err) => {
            console.error("Erreur suppression:", err);
            alert("Erreur lors de la suppression");
          },
          complete: () => {
            if (this.confirmDeleteModalInstance) {
              this.confirmDeleteModalInstance.hide();
            }
            this.venteASupprimerId = null;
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
  this.rechercherVentes();
}

rechercherVentes() {
  const { produit, date } = this.searchCriteria;
  
  // Si aucun critère, charger toutes les ventes
  if (!produit?.trim() && !date?.trim()) {
    this.loadVentes();
    return;
  }

  // Préparer les paramètres
  let params: any = {};
  
  if (produit?.trim()) {
    params.produit = this.removeAccents(produit.trim().toLowerCase());
  }

  if (date?.trim()) {
    // Formater correctement la date pour le back-end
    const [day, month, year] = date.split('/');
    if (day && month && year) {
      params.date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    } else {
      params.date = date.trim();
    }
  }

  // Utiliser la route /recherche du back-end
  this.http.get("http://localhost:5555/vente/recherche", { params }).subscribe({
    next: (result: any) => {
      this.venteArray = result.data || [];
      
      if (this.venteArray.length === 0 && (produit || date)) {
        this.showAlert('Aucune vente trouvée pour ce critère', 'info');
      }
      this.isResultLoaded = true;
    },
    error: (error) => {
      console.error("Erreur lors de la recherche :", error);
      this.showAlert('Erreur lors de la recherche', 'error');
      this.isResultLoaded = true;
    }
  });
}
formatDisplayDate(dateString: string): string {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  // Compensation du fuseau horaire
  date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
  
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  
  return `${day}/${month}/${year}`;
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
  const type = this.searchCriteria.produit?.trim();
  const date = this.searchCriteria.date?.trim();

  if (!type && !date) {
    this.loadVentes();
  } else {
    this.rechercherVentes();
  }
}

// Modifiez cette méthode
checkQuantity() {
  this.showQuantityError = this.quantite > this.availableQuantity;
}

ajout_vente() {

  // Vérification initiale
  if (this.quantite > this.availableQuantity) {
    this.showQuantityError = true;
    return;
  }

  if (!this.productionForm || !this.productionForm.valid) {
    alert('Veuillez remplir tous les champs correctement');
    return;
  }

  // Désactivez le bouton pendant le traitement
  this.isSubmitting = true;

  // Calcul du montant total
  this.montant_total = this.calculMontantTotal();
  if (!this.productionForm || !this.productionForm.valid) {
    alert('Veuillez remplir tous les champs correctement');
    return;
  }

  // Calcul du montant total avant envoi
  this.montant_total = this.calculMontantTotal();

  const bodyData = {
    produit: this.produit,
    quantite: this.quantite,
    unite: this.unite,
    Prix_unitaire: this.Prix_unitaire,
    montant_total: this.montant_total,
    date: this.dateInput
  };
  if (this.id) {
    // Mode modification
    const quantityDifference = this.quantite - this.originalQuantite;
    this.http.put(`http://localhost:5555/vente/update/${this.id}`, bodyData)
      .subscribe({
        next: (res: any) => {
          this.showSuccessMessage("Vente modifiée avec succès");
          this.closeModal();
          this.loadVentes();
          this.resetForm();
          
          // Mise à jour immédiate avec la différence
          this.productionService.updateProductionQuantity(this.produit, -quantityDifference);
          
          // Rechargement complet et diffusion des nouvelles stats
          this.productionService.loadAndBroadcastStats().subscribe({
            next: () => {
              console.log('Stats mises à jour avec succès');
            },
            error: (err) => {
              console.error('Erreur lors du rechargement des stats:', err);
            }
          });
        },
        error: (err) => {
          console.error('Erreur modification:', err);
          alert(`Erreur: ${err.error?.message || err.message}`);
        }
      });
  }
  else {
    // Mode ajout
    this.http.post("http://localhost:5555/vente/ajout", bodyData)
      .subscribe({
        next: (res: any) => {
          this.showSuccessMessage("Vente ajoutée avec succès");
          this.closeModal();
          this.loadVentes();
          this.resetForm();
          
          // Mise à jour des stats
          this.productionService.updateProductionQuantity(this.produit, this.quantite);
          this.productionService.triggerRefreshStats();
          this.productionService.loadAndBroadcastStats();

        },
        error: (err) => {
          console.error('Erreur ajout:', err);
          alert(`Erreur: ${err.error?.message || err.message}`);
        }
      });
  }
}

// Ajoutez cette propriété à votre composant
availableQuantity: number = 0;

// Modifiez la méthode qui gère le changement de produit
onProduitChange() {
  if (this.produit) {
    this.getAvailableQuantity(this.produit);
  }
}

getAvailableQuantity(produit: string) {
  if (!produit) {
    this.availableQuantity = 0;
    return;
  }

  const endpoint = "http://localhost:5555/production/totaux";
  
  this.http.get(endpoint).subscribe({
    next: (result: any) => {
      if (result.status && result.data) {
        const produitLower = produit.toLowerCase();
        let currentQuantity = 0;

        if (produitLower.includes('oeuf')) {
          currentQuantity = result.data.total_oeufs || 0;
          this.unite = 'Oeufs';
        } 
        else if (produitLower.includes('porc')) { // Spécifique à "Viande de porc"
          currentQuantity = result.data.total_viandes || 0;
          this.unite = 'Kilogrammes';
        }
        else if (produitLower.includes('lait')) {
          currentQuantity = result.data.total_lait || 0;
          this.unite = 'Litres';
        }

        // En mode modification, ajoute la quantité originale
        if (this.id && this.originalQuantite) {
          this.availableQuantity = currentQuantity + this.originalQuantite;
        } else {
          this.availableQuantity = currentQuantity;
        }

        this.checkQuantity();
      }
    },
    error: (err) => {
      console.error('Erreur récupération quantité:', err);
      this.availableQuantity = 0;
      this.checkQuantity();
    }
  });
}
getUniteForProduit(produit: string): string {
  if (!produit) return '';
  
  const produitLower = produit.toLowerCase();
  
  if (produitLower.includes('oeuf')) return 'Oeufs';
  if (produitLower.includes('viande') || produitLower.includes('porc')) return 'Kilogrammes';
  if (produitLower.includes('lait')) return 'Litres';
  
  return '';
}


calculMontantTotal(): number {
  const quantiteNum = Number(this.quantite) || 0;
  const prixUnitaireNum = Number(this.Prix_unitaire) || 0;
  this.montant_total = quantiteNum * prixUnitaireNum;
  return this.montant_total;
}

// Ajoutez cette méthode pour charger les stats de production
loadProductionStats() {
  this.http.get("http://localhost:5555/production/totaux")
    .subscribe({
      next: (result: any) => {
        if (result.status && result.data) {
          this.productionStats = result.data;
        }
      },
      error: (err) => {
        console.error('Erreur stats production:', err);
      }
    });
}
  

  resetForm() {
    this.id = undefined;
    this.produit = "";
    this.quantite = 0;
    this.unite = "";
    this.Prix_unitaire = 0;
    this.montant_total = 0;
    this.dateInput = new Date().toISOString().split('T')[0];
    
    if (this.productionForm) {
      this.productionForm.resetForm();
    }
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

  ouvrirConfirmationSuppression(id: number) {
    this.venteASupprimerId = id;
    if (this.confirmDeleteModalInstance) {
      this.confirmDeleteModalInstance.show();
    }
  }

genererPDF() {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const columnGap = 10;
  const columnWidth = (pageWidth - 2 * margin - columnGap) / 2;
  const blockHeight = 45; // Hauteur estimée d’un bloc de vente

  // Titre centré avec une taille de police plus grande pour le titre uniquement
  const originalFontSize = 12;  // Taille de la police d'origine
  doc.setFontSize(24); // Agrandir uniquement pour le titre
  doc.setTextColor(50, 142, 110);
  doc.setFont("helvetica", "bold");
  doc.text("Rapport de Vente", pageWidth / 2, 20, { align: "center" });

  // Revenir à la taille de police originale pour le reste du contenu
  doc.setFontSize(originalFontSize);

  let yPositionLeft = 30;
  let yPositionRight = 30;

  this.venteArray.forEach((vente, index) => {
    const {
      date,
      produit,
      quantite,
      unite,
      Prix_unitaire,
      montant_total,
    } = vente;

    const formattedDate = new Date(date).toLocaleDateString("fr-FR");

    const isLeftColumn = index % 2 === 0;
    const xPosition = isLeftColumn ? margin : margin + columnWidth + columnGap;
    const yPosition = isLeftColumn ? yPositionLeft : yPositionRight;

    doc.setFont("helvetica", "bold");
    doc.setTextColor(0);
    doc.text("Date :", xPosition, yPosition);
    doc.setFont("helvetica", "normal");
    doc.text(`${formattedDate}`, xPosition + 25, yPosition);

    doc.setFont("helvetica", "bold");
    doc.text("Vente du produit :", xPosition, yPosition + 7);
    doc.setFont("helvetica", "normal");
    doc.text(`${produit}`, xPosition + 45, yPosition + 7);

    doc.setFont("helvetica", "bold");
    doc.text("Quantité :", xPosition, yPosition + 14);
    doc.setFont("helvetica", "normal");
    doc.text(`${quantite} ${unite}`, xPosition + 28, yPosition + 14);

    doc.setFont("helvetica", "bold");
    doc.text("Prix unitaire :", xPosition, yPosition + 21);
    doc.setFont("helvetica", "normal");
    doc.text(`${Prix_unitaire} Ar`, xPosition + 36, yPosition + 21);

    doc.setFont("helvetica", "bold");
    doc.text("Montant total :", xPosition, yPosition + 28);
    doc.setFont("helvetica", "normal");
    doc.text(`${montant_total} Ar`, xPosition + 38, yPosition + 28);

    // Ligne de séparation
    doc.setDrawColor(150);
    doc.line(xPosition, yPosition + 35, xPosition + columnWidth, yPosition + 35);

    // Mise à jour yPosition
    if (isLeftColumn) {
      yPositionLeft += blockHeight;
    } else {
      yPositionRight += blockHeight;
    }

    // Si les deux colonnes sont pleines, on change de page
    if (yPositionLeft > 260 && yPositionRight > 260) {
      doc.addPage();
      yPositionLeft = 30;
      yPositionRight = 30;
    }
  });

  // Position pour le total : au plus bas des deux colonnes
  let finalY = Math.max(yPositionLeft, yPositionRight);
  if (finalY > 260) {
    doc.addPage();
    finalY = 30;
  }

  doc.setFontSize(13);
  doc.setTextColor(50, 142, 110);
  doc.setFont("helvetica", "bold");
  doc.text(`Chiffre d'Affaires Total : ${this.montantTotalGlobal} Ar`, margin, finalY);

  doc.save("rapport_vente.pdf");
}





genererPDFVente(vente: any): void {
  // Format personnalisé : 80 mm x 150 mm (ticket)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [80, 150]
  });

  const margin = 10;
  let y = 20;

  const formattedDate = new Date(vente.date).toLocaleDateString('fr-FR');

  doc.setFontSize(14);
  doc.setTextColor(50, 142, 110);
  doc.setFont("helvetica", "bold");
  doc.text("FACTURE", 40, y, { align: "center" });

  doc.setFontSize(11);
  doc.setTextColor(0);
  doc.setFont("helvetica", "normal");

  y += 10;
  doc.text(`Date : ${formattedDate}`, margin, y);
  y += 8;
  doc.text(`Produit : ${vente.produit}`, margin, y);
  y += 8;
  doc.text(`Quantité : ${vente.quantite} ${vente.unite}`, margin, y);
  y += 8;
  doc.text(`Prix unitaire : ${vente.Prix_unitaire} Ar`, margin, y);
  y += 8;
  doc.text(`Montant total : ${vente.montant_total} Ar`, margin, y);

  y += 15;
  doc.setFont("helvetica", "bold");
  doc.text("Merci pour votre achat !", 40, y, { align: "center" });

  doc.save(`facture_vente_${vente.id}.pdf`);
}







}


