export interface Animal {
    animalId: number;
    type: string;
    race: string;
    dateNaissance: Date;
    sexe: string;
    statut: string; // très important pour le `filter`
  }
  