import { Component, ViewChild, ElementRef, OnInit, AfterViewInit, OnDestroy, ChangeDetectorRef, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
declare var bootstrap: any;
import { VaccinationService } from './vaccination.service';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  standalone : true,
  selector: 'app-vaccination',
   imports: [FormsModule, CommonModule, RouterModule, RouterLink, NgxPaginationModule],
  templateUrl: './vaccination.component.html',
  styleUrl: './vaccination.component.scss'
})
export class VaccinationComponent implements AfterViewInit, OnInit, OnDestroy{
          @ViewChild('formModal') formModal!: ElementRef;
            @ViewChild('VaccinForm') VaccinForm!: NgForm;
            @ViewChild('successModal') successModalRef!: ElementRef;
            @ViewChild('confirmDeleteModal') confirmDeleteModalRef!: ElementRef;
confirmDeleteModalInstance: any;
private vaccinationToDeleteId: number | undefined;
successMessage: string = '';
successModalInstance: any;

            
  currentPage: number = 1;
  itemsPerPage: number = 6;
          
            modalInstance: any;
            searchCriteria = {
              type: '',
              annee: ''
            };
          searchInput: string = '';
           
            vaccinationArray: any[] = [];
            isResultLoaded = false;
            isUpdateFormActive = false;
            private subscription!: Subscription;
          
            idVaccin: number | undefined = undefined;

            typeAnimal : string = "";
            dateDernierVaccin !: Date;
            dateVaccinSuivant!: Date;
           
            dateDernierVaccinInput: string = ""
            dateVaccinSuivantInput: string = new Date().toISOString().split('T')[0];
            maxDate: string = new Date().toISOString().split('T')[0];
            isEditMode = false;
            private searchTimeout: any;

           
          
            constructor(private http: HttpClient, private router: Router,
              private cdr: ChangeDetectorRef,
              private zone: NgZone,
              private vaccinationService: VaccinationService 
            ) {}
          
            ngOnInit(): void {
              this.listeVaccination();
            
              this.rechercherVaccination();
               // Écoute des changements de rafraîchissement (dans le cas où un autre composant déclenche le rafraîchissement)
  
            }
          
          // Dans la classe AnimalComponent formulaire modal pour ajout et modification
          openModal() {
            if (!this.modalInstance && this.formModal) {
              this.modalInstance = new bootstrap.Modal(this.formModal.nativeElement, {
                backdrop: 'static',
                keyboard: false
              });
            }
            this.modalInstance.show();
          }
          closeModal() {
            if (this.modalInstance) {
              this.modalInstance.hide();
            }
          }
          
          
          ngAfterViewInit(): void {
            if (this.formModal && !this.modalInstance) {
              this.modalInstance = new bootstrap.Modal(this.formModal.nativeElement, {
                backdrop: false, // Désactive le backdrop de Bootstrap
                keyboard: true   // Permet de fermer avec ESC
              });
            }
          
            if (this.successModalRef && !this.successModalInstance) {
              this.successModalInstance = new bootstrap.Modal(this.successModalRef.nativeElement, {
                backdrop: false, // Désactive le backdrop de Bootstrap
                keyboard: true   // Permet de fermer avec ESC
              });
            }

            if (this.confirmDeleteModalRef && !this.confirmDeleteModalInstance) {
              this.confirmDeleteModalInstance = new bootstrap.Modal(this.confirmDeleteModalRef.nativeElement, {
                backdrop: false,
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
//boîte de dialogue


// Confirmation desuppression
openDeleteConfirmModal(vaccinationId: number) {
  this.vaccinationToDeleteId = vaccinationId;
  this.confirmDeleteModalInstance?.show();
}


// Correction du nom de la méthode pour qu'elle corresponde au template
// Dans votre méthode pour ouvrir la modal
setVaccinationToDelete(vaccinationId: number) {
  this.vaccinationToDeleteId = vaccinationId;
  this.confirmDeleteModalInstance?.show();
  
  // Déplacer le focus vers le bouton de suppression dans la modal
  setTimeout(() => {
    const deleteButton = this.confirmDeleteModalInstance.nativeElement.querySelector('.btn-danger');
    deleteButton?.focus();
  });
}

closeDeleteConfirmModal() {
  this.vaccinationToDeleteId = undefined;
  this.confirmDeleteModalInstance?.hide();
}
confirmDelete() {
  if (!this.vaccinationToDeleteId) return;

  this.http.delete(`http://localhost:5555/vaccination/suppression/${this.vaccinationToDeleteId}`).subscribe({
    next: () => {
      this.closeDeleteConfirmModal();
      this.listeVaccination();
      this.showSuccessModal('Vaccination supprimée avec succès ✅');
    },
    error: (err) => {
      console.error(err);
      this.closeDeleteConfirmModal();
      alert('Erreur lors de la suppression');
    }
  });
}
            // boîte de dialogue de succès
showSuccessModal(message: string) {
  this.successMessage = message;
  this.successModalInstance?.show();
}
closeSuccessModal() {
  this.successModalInstance.hide();
}            
            
           
            
          
          
isFormValid(): boolean {
  return this.typeAnimal.trim() !== '' && this.dateDernierVaccinInput.trim() !== '';
}
         
            RecupereData(vaccin: any) {
              this.idVaccin = vaccin.idVaccin;
              this.typeAnimal = vaccin.typeAnimal;
            
              // Corriger le décalage dû au fuseau horaire
              this.dateDernierVaccinInput = this.formatLocalDate(vaccin.dateDernierVaccin);
              this.dateVaccinSuivantInput = this.formatLocalDate(vaccin.dateVaccinSuivant);
            
              this.isEditMode = true;
              this.openModal();
            }
            formatLocalDate(dateStr: string): string {
              const date = new Date(dateStr);
              const userTimezoneOffset = date.getTimezoneOffset() * 60000;
              const localISOTime = new Date(date.getTime() - userTimezoneOffset).toISOString();
              return localISOTime.split('T')[0];
            }
            
            minSearchLength = 4;

            rechercherVaccination() {
              const { type, annee } = this.searchCriteria;
            
              // Si les champs sont vides, on recharge toutes les vaccinations et on notifie un rafraîchissement
              if (!type?.trim() && !annee?.toString()?.trim()) {
                this.listeVaccination(); // Charger toutes les vaccinations
                this.vaccinationService.notifyRefresh(); // Notifier un rafraîchissement
                return;
              }
            
              let params: any = {};
            
              if (type?.trim()) {
                params.typeAnimal = this.removeAccents(type.trim().toLowerCase());
              }
            
              if (annee?.toString()?.trim()) {
                const anneeStr = annee.toString().trim();
                if (anneeStr.length < 4) return;
            
                const anneeNum = parseInt(anneeStr, 10);
                if (!isNaN(anneeNum)) {
                  params.annee = anneeNum;
                  // Ajout d'un paramètre pour forcer le rafraîchissement
                  params._t = Date.now();
                }
              }
            
              this.http.get("http://localhost:5555/vaccination/recherche", { params })
                .subscribe({
                  next: (result: any) => {
                    this.vaccinationArray = result.data || [];
                    if (this.vaccinationArray.length === 0 && (params.typeAnimal || params.annee)) {
                      this.showAlert('Aucune vaccination trouvé pour ce critère )', 'info');
                    }
                    this.vaccinationService.notifyRefresh(); // Notifier le rafraîchissement après la recherche
                  },
                  error: (error) => {
                    console.error('Erreur:', error);
                    this.showAlert('Erreur lors de la recherche', 'error');
                    this.listeVaccination(); // Recharger toutes les vaccinations en cas d'erreur
                    this.vaccinationService.notifyRefresh(); // Notifier le rafraîchissement en cas d'erreur
                  }
                });
            }
            
            onSearchInputChangeVaccin() {
              clearTimeout(this.searchTimeout);
              this.searchTimeout = setTimeout(() => {
                // Ne pas déclencher la recherche si l'année a moins de 4 caractères ou si aucun critère n'est fourni
                if (this.searchCriteria.annee?.toString().length < 4 && !this.searchCriteria.type) {
                  return;
                }
                this.rechercherVaccination(); // Appeler la fonction de recherche
              }, 500); // Augmenter légèrement le délai
            }
            
                  
          removeAccents(str: string): string {
            if (!str) return '';
            return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
          }
          
          showMessage = false;
          messageText = '';
          messageType = ''; // 'success' ou 'error'
          
          private showAlert(message: string, type: string) {
            this.messageText = message;
            this.messageType = type;
            this.showMessage = true;
            setTimeout(() => this.showMessage = false, 3000);
          }

                              
                    
          
      
      
          chargerVaccination(idVaccin: number) {
            this.http.get(`http://localhost:5555/vaccination/${idVaccin}`)
              .subscribe({
                next: (res: any) => {
                  const vaccination = res.data;
                  this.typeAnimal = vaccination.typeAnimal;
              
                  // Reformater la date si nécessaire
                  this.dateDernierVaccinInput = new Date(vaccination.dateDernierVaccin).toISOString().split('T')[0];
                  this.dateVaccinSuivantInput = new Date(vaccination.dateVaccinSuivant).toISOString().split('T')[0];
                 
                },
                error: (err) => {
                  console.error('Erreur chargement vaccination:', err);
                  alert('Erreur lors du chargement de la vaccination.');
                }
              });
          }
          
      // Dans la classe VaccinationComponent

// Modifiez la méthode onDateChange()
onDateChange() {
  if (this.dateDernierVaccinInput) {
    this.dateVaccinSuivantInput = this.calculateDateVaccinSuivant(this.dateDernierVaccinInput);
  } else {
    // Si aucune date n'est sélectionnée, calculer 6 mois après aujourd'hui
    const today = new Date();
    today.setMonth(today.getMonth() + 6);
    this.dateVaccinSuivantInput = today.toISOString().split('T')[0];
  }
  
  // Pour affichage et stockage local si besoin
  this.dateDernierVaccin = this.dateDernierVaccinInput ? new Date(this.dateDernierVaccinInput) : new Date();
  this.dateVaccinSuivant = new Date(this.dateVaccinSuivantInput);
}

// Ajoutez cette méthode pour vérifier les vaccinations à venir
checkUpcomingVaccinations() {
  const today = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(today.getDate() + 7); // 7 jours à partir d'aujourd'hui
  
  const upcomingVaccinations = this.vaccinationArray.filter(vaccin => {
    const vaccinDate = new Date(vaccin.dateVaccinSuivant);
    return vaccinDate >= today && vaccinDate <= nextWeek;
  });

  if (upcomingVaccinations.length > 0) {
    this.showVaccinationReminder(upcomingVaccinations);
  }
}

// Méthode pour afficher les rappels de vaccination
showVaccinationReminder(vaccinations: any[]) {
  if (document.querySelector('.modal.show')) {
    return; 
  }
  
  // Création de l'élément modal
  const modalElement = document.createElement('div');
  modalElement.className = 'modal fade';
  modalElement.style.display = 'block';
  modalElement.innerHTML = `
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header bg-warning">
          <h5 class="modal-title" style="color: #ffffff">
  <i class="fas fa-exclamation-triangle me-2"></i> Rappel de vaccination
</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" style="color: #ffffff"></button>
        </div>
        <div class="modal-body">
          <p>Les vaccinations suivantes sont prévues dans les 7 prochains jours :</p>
          <ul>
            ${vaccinations.map(v => `
              <li>
                ${v.typeAnimal} - ${new Date(v.dateVaccinSuivant).toLocaleDateString()}
              </li>
            `).join('')}
          </ul>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-warning" id="reminder-ok-button" style="color: #ffffff">OK</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modalElement);
  
  // Création de la modal avec configuration
  const reminderModal = new bootstrap.Modal(modalElement, {
    backdrop: false,
    keyboard: true
  });
  
  // Affichage de la modal
  reminderModal.show();

  // Variable pour suivre si la fermeture est déjà en cours
  let isClosing = false;

  // Gestion du bouton OK
  const okButton = modalElement.querySelector('#reminder-ok-button');
  if (okButton) {
    okButton.addEventListener('click', () => {
      if (!isClosing) {
        isClosing = true;
        reminderModal.hide();
      }
    });
  }

  // Nettoyage après fermeture
  modalElement.addEventListener('hidden.bs.modal', () => {
    if (document.body.contains(modalElement)) {
      document.body.removeChild(modalElement);
    }
  });
}

// listeVaccination() pour appeler le rappel après le chargement
listeVaccination() {
  this.vaccinationService.listeVaccination().subscribe({
    next: (res: any) => {
      if (res && res.data) {
        this.vaccinationArray = res.data;
        // Vérifier les vaccinations à venir après le chargement
        this.checkUpcomingVaccinations();
      } else {
        console.error('Données de vaccination manquantes ou mal formatées');
        this.vaccinationArray = [];
      }
      this.isResultLoaded = true;
    },
    error: (err) => {
      console.error("Erreur chargement liste:", err);
      this.isResultLoaded = true;
      this.vaccinationArray = [];
    }
  });
}
          




// Méthode resetForm() modifiée
resetForm() {
  this.idVaccin = undefined;

  this.typeAnimal = '';
  this.dateDernierVaccinInput = '';
  this.dateVaccinSuivantInput = '';
  this.isEditMode = false;
}


ajouterVaccination() {
  if (!this.VaccinForm.valid) {
    alert('Veuillez remplir tous les champs.');
    return;
  }

  const bodyData = {
    typeAnimal: this.typeAnimal,
    dateDernierVaccin: this.dateDernierVaccinInput,
    dateVaccinSuivant: this.calculateDateVaccinSuivant(this.dateDernierVaccinInput),
  };

  this.http.post("http://localhost:5555/vaccination/ajout", bodyData).subscribe({
    next: () => {
      this.resetForm();
      this.listeVaccination(); 
      
      // Fermer le modal de formulaire d'abord
      this.closeModal();
      
      // Afficher directement le modal de succès
      this.showSuccessModal('Vaccination ajoutée  avec succès ✅');
    },
    error: (err) => {
      console.error(err);
      alert('Erreur lors de l’ajout');
    }
  });
}


modifierVaccination() {
  if (!this.idVaccin) return;

  const bodyData = {
    typeAnimal: this.typeAnimal,
    dateDernierVaccin: this.dateDernierVaccinInput,
    dateVaccinSuivant: this.calculateDateVaccinSuivant(this.dateDernierVaccinInput),
  };

  this.http.put(`http://localhost:5555/vaccination/update/${this.idVaccin}`, bodyData).subscribe({
    next: () => {
      this.resetForm();
      this.listeVaccination(); 
      
      // Fermer le modal de formulaire d'abord
      this.closeModal();
      
      // Afficher directement le modal de succès
      this.showSuccessModal('Vaccination  modifiée avec succès ✅');
    },
    error: (err) => {
      console.error(err);
      alert('Erreur lors de la modification');
    }
  });
}

calculateDateVaccinSuivant(dateStr: string): string {
  const date = new Date(dateStr);
  const currentDay = date.getDate();

  // Ajouter 6 mois
  date.setMonth(date.getMonth() + 6);

  // Corriger si le jour change à cause d’un débordement
  if (date.getDate() !== currentDay) {
    date.setDate(0); // met au dernier jour du mois précédent
  }

  return date.toISOString().split('T')[0];
}


         



}
