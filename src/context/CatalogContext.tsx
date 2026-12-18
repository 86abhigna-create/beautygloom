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

const CatalogContext = createContext<CatalogResponse>(DEFAULT_CATALOG);

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [catalog, setCatalog] = useState<CatalogResponse>(DEFAULT_CATALOG);

  useEffect(() => {
    let active = true;
    void fetchCatalog()
      .then((data) => {
        if (!active || !data.products?.length) return;
        setCatalog(data);
      })
      .catch(() => {
        // Keep bundled catalog defaults if offline
      });
    return () => {
      active = false;
    };
  }, []);

  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
};

export function useCatalog(): CatalogResponse {
  return useContext(CatalogContext);
}
