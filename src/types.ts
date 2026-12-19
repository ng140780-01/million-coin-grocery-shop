export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  price: number;
  description: string;
  inStock: boolean;
  isNew: boolean;
  imageUrl: string;
  arrivalDate: string;
}

export interface Promotion {
  id: string;
  productId: string;
  salePrice: number;
  badge: string;
  startDate: string;
  endDate: string;
}

export interface StoreSettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: { label: string; value: string }[];
  announcement: string;
}

export interface StoreData {
  products: Product[];
  categories: Category[];
  promotions: Promotion[];
  store: StoreSettings;
}
