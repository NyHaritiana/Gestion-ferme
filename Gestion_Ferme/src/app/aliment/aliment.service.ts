import { Injectable } from '@angular/core';
import { AlimentRepository } from './aliment.repository';
import { Observable } from 'rxjs';
import { Aliment } from './aliment.model';
import { AlimentAjout } from './alimentAjout';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, catchError, throwError } from 'rxjs';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AlimentService {
  private refreshSubject = new Subject<void>()
  private url = 'http://localhost:5555/aliment/ajoutAliment';
  private _aliments$ = new BehaviorSubject<Aliment[]>([]);
  private _error$ = new BehaviorSubject<string | null>(null);
  refresh$ = this.refreshSubject.asObservable();

 

  notifyRefresh() {
    this.refreshSubject.next();
  }

  constructor(private alimentRepository: AlimentRepository, private http: HttpClient) {}

  get aliments$() {
    return this._aliments$.asObservable();
  }

  get error$() {
    return this._error$.asObservable();
  }

  getAliments(): Observable<Aliment[]> {
    return this.alimentRepository.getAliments().pipe(
      catchError(this.handleError)
    );
  }

  getAlimentById(id: number): Observable<Aliment> {
    return this.alimentRepository.getAlimentById(id).pipe(
      catchError(this.handleError)
    );
  }

  searchAliments(term: string): void {
    this.alimentRepository.searchAliments(term).subscribe({
      next: (aliments) => this._aliments$.next(aliments),
      error: (err) => this._error$.next(this.getErrorMessage(err))
    });
  }
  
  ajouterAliment(aliment: AlimentAjout): Observable<any> {
    return this.http.post(this.url, aliment).pipe(
      catchError(this.handleError)
    );
  }

  updateAliment(aliment: Aliment): Observable<any> {
    return this.alimentRepository.updateAliment(aliment).pipe(
      catchError(this.handleError)
    );
  }

  deleteAliment(id: number): Observable<any> {
    return this.alimentRepository.deleteAliment(id).pipe(
      catchError(this.handleError)
    );
  }

  formatDateForDisplay(date: string | Date): string {
    if (typeof date === 'string') {
      return date;
    }
    return date.toISOString().split('T')[0];
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Une erreur inconnue est survenue';
    if (error.error instanceof ErrorEvent) {
      // Erreur côté client
      errorMessage = `Erreur: ${error.error.message}`;
    } else {
      // Erreur côté serveur
      if (error.status === 400 && error.error.message) {
        errorMessage = error.error.message;
      } else if (error.status === 500) {
        errorMessage = 'Erreur serveur - veuillez réessayer plus tard';
      }
    }
    return throwError(() => new Error(errorMessage));
  }

  private getErrorMessage(error: any): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.message || error.message;
    }
    return error.message || 'Erreur inconnue';
  }
}