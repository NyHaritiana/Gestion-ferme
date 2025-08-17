export interface AlimentAjout {
  nom: string;
  unite: string;
  prix_unitaire: number;
  quantite?: number; // optionnel pour le stock initial
  motif?: string; // optionnel pour le motif de l'opération
}

export interface AlimentResponse {
  message: string;
  alimentId: number;
  action: 'create' | 'update';
}