import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideHttpClient } from '@angular/common/http';  // Changé depuis HttpClientModule
import { provideRouter } from '@angular/router';  // Nouvelle façon de fournir le router
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),  // Nouvelle façon de fournir HttpClient
    provideRouter(routes) // Nouvelle façon de fournir les routes
  ]
});