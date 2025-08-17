import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VaccinationService {
  private refreshSubject = new Subject<void>();
  refresh$ = this.refreshSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Notification pour forcer un refresh si besoin
  notifyRefresh() {
    this.refreshSubject.next();
  }

  // Récupérer toutes les productions
  listeVaccination() {
    return this.http.get("http://localhost:5555/vaccination/liste");
  }
}
