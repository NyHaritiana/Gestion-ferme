export enum OperationType {
    ENTREE = 'entrée',
    SORTIE = 'sortie',
    AJUSTEMENT = 'ajustement'
  }
  
  export interface MouvementStock {
    id: number;
    aliment_id: number;
    quantite: number;
    operation_type: OperationType;
    motif?: string;
    date_ajout: Date;
    aliment?: string; // Pour les jointures
    unite?: string;       // Pour les jointures
  }