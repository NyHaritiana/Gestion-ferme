import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subject, Observable } from 'rxjs';
import { Animal } from './animal.model'; // adapte le chemin si besoin

@Injectable({
  providedIn: 'root'
})
export class AnimalService {
  private refreshSubject = new Subject<void>();
  refresh$ = this.refreshSubject.asObservable();

  constructor(private http: HttpClient) {}

  notifyRefresh() {
    this.refreshSubject.next();
  }
  ListeAnimaux(): Observable<any[]> {
    return this.http.get<any[]>("http://localhost:5555/animaux");
  }
  
}
