import type { Category, Product, Promotion, StoreData } from './types';

export const initialCategories: Category[] = [
  { id: 'noodles', name: 'Instant noodles', description: 'Noodles, ramen and quick meals' },
  { id: 'rice', name: 'Rice and grains', description: 'Rice and grains for everyday cooking' },
  { id: 'sauces', name: 'Sauces and seasonings', description: 'Sauces, pastes and seasonings' },
  { id: 'frozen', name: 'Frozen food', description: 'Frozen dumplings and favourites' },
  { id: 'snacks', name: 'Snacks and sweets', description: 'Sweet and savoury treats' },
  { id: 'drinks', name: 'Drinks', description: 'Drinks and refreshments' },
  { id: 'vegetables', name: 'Fresh vegetables', description: 'Fresh greens and produce' },
  { id: 'ingredients', name: 'Asian cooking ingredients', description: 'Ingredients for home cooking' },
  { id: 'household', name: 'Household products', description: 'Everyday household essentials' },
];

const photos = {
  noodles: '/images/fallback-noodles.svg',
  rice: '/images/golden-phoenix-thai-jasmine-rice-5kg.png',
  sauce: '/images/fallback-sauce.svg',
  dumplings: '/images/fallback-frozen.svg',
  pocky: '/images/fallback-snacks.svg',
  bokChoy: '/images/fresh-shanghai-bok-choy-500g.png',
  ramune: '/images/fallback-drinks.svg',
  chilliOil: '/images/current-product-preview.png',
};

const sampleProducts: Product[] = [
  { id: 'shin-ramyun', name: 'Shin Ramyun Spicy Noodle 5-Pack', brand: 'Nongshim', categoryId: 'noodles', price: 9.2, description: 'Classic Korean instant noodles with a bold, warming chilli broth.', inStock: true, isNew: false, imageUrl: photos.noodles, arrivalDate: '' },
  { id: 'thai-jasmine-rice', name: 'Thai Jasmine Rice 5kg', brand: 'Golden Phoenix', categoryId: 'rice', price: 22.9, description: 'Fragrant long-grain jasmine rice for everyday meals, stir-fries and curries.', inStock: true, isNew: false, imageUrl: photos.rice, arrivalDate: '' },
  { id: 'soy-sauce', name: 'Naturally Brewed Soy Sauce 1L', brand: 'Kikkoman', categoryId: 'sauces', price: 9.5, description: 'A naturally brewed soy sauce for marinades, dipping and everyday seasoning.', inStock: true, isNew: false, imageUrl: photos.sauce, arrivalDate: '' },
  { id: 'pork-dumplings', name: 'Pork & Chive Dumplings 600g', brand: 'Bibigo', categoryId: 'frozen', price: 11.9, description: 'Juicy pork and chive dumplings, ready to pan-fry, steam or boil.', inStock: true, isNew: false, imageUrl: photos.dumplings, arrivalDate: '' },
  { id: 'pocky-matcha', name: 'Pocky Matcha Green Tea 39g', brand: 'Glico', categoryId: 'snacks', price: 3.2, description: 'Crisp biscuit sticks coated in a smooth green tea cream.', inStock: true, isNew: true, imageUrl: photos.pocky, arrivalDate: '2026-12-17' },
  { id: 'bok-choy', name: 'Fresh Shanghai Bok Choy 500g', brand: 'Local Grower', categoryId: 'vegetables', price: 3.8, description: 'Fresh, crisp Shanghai bok choy, perfect for quick stir-fries and soups.', inStock: true, isNew: true, imageUrl: photos.bokChoy, arrivalDate: '2026-12-19' },
  { id: 'ramune', name: 'Japanese Ramune Soda 200ml', brand: 'Sangaria', categoryId: 'drinks', price: 3.5, description: 'A refreshing Japanese lemon-lime soda in a classic Ramune-style bottle.', inStock: false, isNew: true, imageUrl: photos.ramune, arrivalDate: '2026-12-16' },
  { id: 'crispy-chilli', name: 'Crispy Chilli in Oil 210g', brand: 'Lao Gan Ma', categoryId: 'sauces', price: 5.2, description: 'Crispy chilli and fermented soybeans to add savoury heat to noodles, dumplings and rice.', inStock: true, isNew: true, imageUrl: photos.chilliOil, arrivalDate: '2026-12-18' },
];

const samplePromotions: Promotion[] = [
  { id: 'offer-rice', productId: 'thai-jasmine-rice', salePrice: 18.9, badge: 'Save $4.00', startDate: '2026-12-15', endDate: '2026-12-21' },
  { id: 'offer-noodles', productId: 'shin-ramyun', salePrice: 7.5, badge: 'Save $1.70', startDate: '2026-12-15', endDate: '2026-12-21' },
  { id: 'offer-dumplings', productId: 'pork-dumplings', salePrice: 9.9, badge: 'Save $2.00', startDate: '2026-12-15', endDate: '2026-12-21' },
  { id: 'offer-soy', productId: 'soy-sauce', salePrice: 7.9, badge: 'Save $1.60', startDate: '2026-12-15', endDate: '2026-12-21' },
];

export const initialData: StoreData = {
  products: sampleProducts,
  categories: initialCategories,
  promotions: samplePromotions,
  store: {
    name: 'Million Coin Asian Grocery Shop',
    address: '82 Tay Street, Invercargill 9810, New Zealand',
    phone: '03 218 3288',
    email: '',
    hours: [
      { label: 'Monday – Friday', value: '9:00 AM – 6:30 PM' },
      { label: 'Saturday', value: '9:00 AM – 6:30 PM' },
      { label: 'Sunday', value: '9:00 AM – 6:00 PM' },
    ],
    announcement: 'Fresh Shanghai bok choy, gai lan, and Taiwanese dumplings just arrived in store this morning!',
  },
};

export const currency = new Intl.NumberFormat('en-NZ', {
  style: 'currency',
  currency: 'NZD',
});

export function todayLocalISO(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getActivePromotion(productId: string, promotions: Promotion[], today = new Date()): Promotion | undefined {
  const date = todayLocalISO(today);
  return promotions.find((promotion) =>
    promotion.productId === productId &&
    promotion.startDate <= date &&
    promotion.endDate >= date,
  );
}
