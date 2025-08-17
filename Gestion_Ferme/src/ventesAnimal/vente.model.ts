export interface Vente {
  id?: number;
  client_id: number;
  produit_id: number;
  quantite: number;
  prix_unitaire: number;
  date_vente?: Date;
  montant_total?: number;
  
  // Champs joints (optionnels)
  client_nom?: string;
  produit_nom?: string;
  produit_unite?: string;
  type_produit?: string;
}

export interface VenteDetails extends Vente {
  client?: {
      id?: number;
      nom: string;
      telephone?: string;
  };
  produit?: {
      id: number;
      nom: string;
      unite: string;
      prix_unitaire: number;
      type_id: number;
  };
}

export interface VenteListResponse {
  ventes: Vente[];
  total: number;
  page: number;
  limit: number;
}