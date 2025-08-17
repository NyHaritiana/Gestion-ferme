export interface StockActuel {
  id: number; // Ajouté car présent dans la requête SQL
  nom: string;
  unite: string;
  quantite: number;
  prix_unitaire: number;
  valeur_stock: number;
  }