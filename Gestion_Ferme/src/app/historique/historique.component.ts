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
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
declare var bootstrap: any;

@Component({
  selector: 'app-historique',
  templateUrl: './historique.component.html',
  standalone: true,
  imports: [CommonModule, NgxPaginationModule, FormsModule, RouterLink],
  styleUrls: ['./historique.component.scss']
})
export class HistoriqueComponent implements OnInit {
  
 
  
  @ViewChild('formModal') formModal!: ElementRef;
  @ViewChild('animalForm') animalForm!: NgForm;
  @ViewChild('successModal') successModal!: ElementRef;
  @ViewChild('confirmDeleteModal') confirmDeleteModal!: ElementRef;
  @ViewChild('alimentForm') alimentForm!: NgForm;
  date_debut: string = '';
  date_fin: string = '';
rations: any[] =[];
  animaux: any[] = [];
  aliments: any[] = [];
  historiqueStock: any[] = [];
  // Ajoutez dans la classe
showMessage: boolean = false;
messageText: string = '';
messageType: string = 'info'; // Peut être 'info', 'success', 'warning', 'danger'
 
 
 
  
searchCriteria = {
  nom_aliment: '',
  date: ''
};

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
    this.fetchHistoriqueStock();
   
    this.chargerToutHistorique();
  }
  fetchHistoriqueStock(): void {
    this.http.get<any[]>('http://localhost:5555/stockAliments/historiqueStock')
      .subscribe({
        next: (data) => {
          this.historiqueStock = data;
          
        },
        error: (err) => {
          console.error('Erreur lors du chargement:', err);
          
        }
      });
  }

  getOperationLabel(operationType: string): string {
    const labels: {[key: string]: string} = {
      'entree': 'entree',
      'sortie': 'sortie',
      'ajustement': 'Ajustement'
    };
    return labels[operationType] || operationType;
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
   
     
    ouvrirConfirmationSuppression(id: number) {
      this.rationASupprimerId = id;
      if (this.confirmDeleteModalInstance) {
        this.confirmDeleteModalInstance.show();
      }
    }
    ajouterRation() {
      this.openModal();
    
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
        this.http.patch(`http://localhost:5555/ration/update/${this.rationId}`, bodyData)
          .subscribe({
            next: (res: any) => {
              this.showSuccessMessage("Ration modifiée avec succès");
              this.resetForm();
              this.closeModal();
              this.getRations();

              this.alimentService?.notifyRefresh?.();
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

              this.alimentService?.notifyRefresh?.();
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
        console.error("Numéro de l'animal invalide :", this.rationASupprimerId);
        return;
      }
    
      console.log("Suppression de l'animal avec numéro :", this.rationASupprimerId);
    
      this.http.delete("http://localhost:5555/ration/delete/" + this.rationASupprimerId)
        .subscribe({
          next: (result: any) => {
            console.log("Ration supprimé");
            
            this.getRations();
          },
          error: (err) => {
            console.error("Erreur lors de la suppression :", err);
          },
          complete: () => {
            if (this.confirmDeleteModalInstance) {
              this.confirmDeleteModalInstance.hide();
              this.showSuccessMessage('Vaccination supprimée avec succès ✅');
            }
            this.rationASupprimerId = null;
          }
        });
    }
    
    resetForm() {
    
    }

    //Recherche 



// Méthode pour valider la saisie de date
onDateKeydown(event: KeyboardEvent) {
  // Autoriser uniquement chiffres, slash et touches de contrôle
  if (!/[0-9\/]/.test(event.key) && 
      !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)) {
    event.preventDefault();
  }
}

// Méthode pour formater automatiquement la date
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



// Méthode pour charger tout l'historique
chargerToutHistorique(): void {
  this.http.get('http://localhost:5555/ration/historique')
      .subscribe({
          next: (data: any) => {
              this.historiqueStock = data;
              this.showMessage = data.length === 0;
              this.messageText = data.length === 0 ? 'Aucun historique trouvé' : '';
              this.messageType = 'info';
          },
          error: (err) => {
              console.error('Erreur chargement historique', err);
              this.showMessage = true;
              this.messageText = 'Erreur lors du chargement des données';
              this.messageType = 'danger';
          }
      });
}

// Méthode pour détecter les changements dans la recherche
onSearchInputChange() {
  const nomAliment = this.searchCriteria.nom_aliment?.trim();
  const date = this.searchCriteria.date?.trim();

  if (!nomAliment && !date) {
      this.chargerToutHistorique();
  }
}

rechercherHistorique(): void {
  const nomAliment = this.searchCriteria.nom_aliment?.trim();
  const date = this.searchCriteria.date?.trim();

  if (!nomAliment && !date) {
      this.chargerToutHistorique();
      return;
  }

  const url = 'http://localhost:5555/ration/historique';
  const params: any = {};

  if (nomAliment) {
      params.nom_aliment = nomAliment; // Doit correspondre au nom attendu par le backend
  }

  if (date) {
      if (/^\d{4}$/.test(date)) {
          params.annee = date;
      } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
          const [day, month, year] = date.split('/');
          params.date = `${year}-${month}-${day}`;
      }
  }

  this.http.get(url, { params })
      .subscribe({
          next: (data: any) => {
              this.historiqueStock = data;
              this.showMessage = data.length === 0;
              this.messageText = data.length === 0 ? 'Aucun historique trouvé pour ce critère' : '';
              this.messageType = 'info';
          },
          error: (err) => {
              console.error('Erreur chargement historique', err);
              this.showMessage = true;
              this.messageText = 'Erreur lors de la recherche';
              this.messageType = 'danger';
          }
      });
}

//Génerer PDF
    genererRelevePDF() {
  this.http.get(`http://localhost:5555/stockAliments/releveAliments?date_debut=${this.date_debut}&date_fin=${this.date_fin}`)
    .subscribe({
      next: (data: any) => {
        // Formatage des dates dans le format jj/mm/yyyy
        const periodeFormatted = `${this.formatDateFr(this.date_debut)} à ${this.formatDateFr(this.date_fin)}`;
        this.creerPDF(data, periodeFormatted); // Passer la période formatée à la fonction de création de PDF
        this.showSuccessMessage("Relevé du mouvement généré avec succès");
        this.closeModal(); // Fermer le modal seulement après succès
        this.resetForm();
      },
      error: (err) => {
        console.error('Erreur:', err);
        alert("Erreur lors de la génération du relevé");
      }
    });
}

formatDateFr(dateStr: string): string {
  const date = new Date(dateStr);

  // Vérification si la date est valide
  if (isNaN(date.getTime())) {
    console.error(`Erreur de format de date: ${dateStr}`);
    return ''; // ou un message d'erreur ou une valeur par défaut
  }

  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}



creerPDF(data: any, periode: string) {
  console.log(data);
  const doc = new jsPDF();

  // Titre centré et coloré
  doc.setFontSize(18);
  doc.setTextColor(50, 142, 110); // Couleur #328E6E
  const titre = 'Relevé des mouvements d\'aliments';
  const titreWidth = doc.getTextWidth(titre);
  const pageWidth = doc.internal.pageSize.getWidth();
  const titreX = (pageWidth - titreWidth) / 2;
  doc.text(titre, titreX, 20);

  // Période
  doc.setFontSize(12);
  doc.setTextColor(50, 142, 110); // Couleur #328E6E
  doc.text(`Période: ${periode}`, 14, 30);
  // _______________ ligne soulignée ________________

  // Tableau avec en-tête colorée
  autoTable(doc, {
    head: [['Date', 'Aliment', 'Type', 'Quantité', 'Unité', 'Montant', 'Motif']],
    body: data.operations.map((op: any) => [
      this.formatDateFr(op.date),
      op.aliment,
      op.type_operation === 'entree' ? 'entree' : 'sortie',
      op.quantite,
      op.unite,
      op.montant_total,
      op.motif
    ]),
    startY: 40,
    headStyles: {
      fillColor: [255, 255, 255], // Fond blanc
      textColor: [50, 142, 110], // Couleur #328E6E
      fontStyle: 'bold',
      lineWidth: 0.2,
      lineColor: [0, 0, 0]
    },
    styles: {
      fontSize: 10,
      lineWidth: 0.2,
      lineColor: [0, 0, 0]
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255]
    },
    margin: { top: 40 }
  });

  // Totaux
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(12);


  let yOffset = finalY + 8;
  const lineHeight = 7;

  // Entrées
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(50, 142, 110); // Couleur #328E6E
  doc.text('Entrées:', 14, yOffset);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0); // Noir
  yOffset += lineHeight;

  const entreesParUnite = this.groupByUnite(data.operations.filter((op: any) => op.type_operation === 'entree'));
  Object.keys(entreesParUnite).forEach(unite => {
    const total = entreesParUnite[unite].reduce((sum, op) => sum + op.quantite, 0);
    const montant = entreesParUnite[unite].reduce((sum, op) => sum + op.montant_total, 0);
    doc.text(`- ${total} ${unite} (${montant} Ar)`, 20, yOffset);
    yOffset += lineHeight;
  });

  // Sorties
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(50, 142, 110); // Couleur #328E6E
  doc.text('Sorties:', 14, yOffset);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0); // Noir
  yOffset += lineHeight;

  const sortiesParUnite = this.groupByUnite(data.operations.filter((op: any) => op.type_operation === 'sortie'));
  Object.keys(sortiesParUnite).forEach(unite => {
    const total = sortiesParUnite[unite].reduce((sum, op) => sum + op.quantite, 0);
    const montant = sortiesParUnite[unite].reduce((sum, op) => sum + op.montant_total, 0);
    doc.text(`- ${total} ${unite} (${montant} Ar)`, 20, yOffset);
    yOffset += lineHeight;
  });

  // Sauvegarde
  doc.save(`releve_aliments_${periode.replace(' à ', '_')}.pdf`);
}


// Fonction utilitaire pour grouper par unité
groupByUnite(operations: any[]): { [key: string]: any[] } {
  return operations.reduce((acc, op) => {
    if (!acc[op.unite]) {
      acc[op.unite] = [];
    }
    acc[op.unite].push(op);
    return acc;
  }, {});
}



  }
    
  
  

  
  