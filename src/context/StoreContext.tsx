import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { initialData } from '../data';
import type { Category, Product, Promotion, StoreData, StoreSettings } from '../types';

const STORAGE_KEY = 'million-coin-store-v1';

interface StoreContextValue extends StoreData {
  persistenceError: string;
  setProducts: (products: Product[]) => void;
  setCategories: (categories: Category[]) => void;
  setPromotions: (promotions: Promotion[]) => void;
  setStore: (store: StoreSettings) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadStore(): StoreData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return initialData;
    const parsed: unknown = JSON.parse(stored);
    if (
      typeof parsed === 'object' && parsed !== null &&
      'products' in parsed && Array.isArray(parsed.products) &&
      'categories' in parsed && Array.isArray(parsed.categories) &&
      'promotions' in parsed && Array.isArray(parsed.promotions) &&
      'store' in parsed && typeof parsed.store === 'object' && parsed.store !== null
    ) return parsed as StoreData;
    console.error('Saved store data has an unexpected shape; loading the demo data instead.');
  } catch (error) {
    console.error('Could not read saved store data.', error);
  }
  return initialData;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StoreData>(loadStore);
  const [persistenceError, setPersistenceError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setPersistenceError('');
    } catch (error) {
      console.error('Could not save store data to local storage.', error);
      setPersistenceError('Changes could not be saved in this browser. Try a smaller image or clear local storage.');
    }
  }, [data]);

  const value = useMemo<StoreContextValue>(() => ({
    ...data,
    persistenceError,
    setProducts: (products) => setData((current) => ({ ...current, products })),
    setCategories: (categories) => setData((current) => ({ ...current, categories })),
    setPromotions: (promotions) => setData((current) => ({ ...current, promotions })),
    setStore: (store) => setData((current) => ({ ...current, store })),
  }), [data, persistenceError]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside StoreProvider.');
  return context;
}
