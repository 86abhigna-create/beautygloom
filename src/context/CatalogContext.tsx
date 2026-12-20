import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CATEGORIES as DEFAULT_CATEGORIES,
  CUSTOMER_REVIEWS as DEFAULT_REVIEWS,
  FAQS as DEFAULT_FAQS,
  PRODUCTS as DEFAULT_PRODUCTS,
  PROMO_CODES as DEFAULT_PROMO_CODES,
} from '../data/catalog';
import { fetchCatalog, type CatalogResponse } from '../lib/api';

const DEFAULT_CATALOG: CatalogResponse = {
  categories: DEFAULT_CATEGORIES,
  products: DEFAULT_PRODUCTS,
  reviews: DEFAULT_REVIEWS,
  faqs: DEFAULT_FAQS,
  promoCodes: DEFAULT_PROMO_CODES,
};

export interface CatalogContextValue extends CatalogResponse {
  refreshCatalog: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue>({
  ...DEFAULT_CATALOG,
  refreshCatalog: async () => {},
});

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [catalog, setCatalog] = useState<CatalogResponse>(DEFAULT_CATALOG);

  const refreshCatalog = async () => {
    try {
      const data = await fetchCatalog();
      if (data.products?.length) {
        setCatalog(data);
      }
    } catch {
      // Keep existing catalog
    }
  };

  useEffect(() => {
    void refreshCatalog();
  }, []);

  return (
    <CatalogContext.Provider value={{ ...catalog, refreshCatalog }}>
      {children}
    </CatalogContext.Provider>
  );
};

export function useCatalog(): CatalogContextValue {
  return useContext(CatalogContext);
}

