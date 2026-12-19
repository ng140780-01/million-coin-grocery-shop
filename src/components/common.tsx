import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { currency, getActivePromotion } from '../data';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';

export function Icon({ children, className = '' }: { children: string; className?: string }) {
  return <span aria-hidden="true" className={`icon ${className}`}>{children}</span>;
}

export function Brand({ small = false }: { small?: boolean }) {
  const { store } = useStore();
  return (
    <Link className={`brand ${small ? 'brand-small' : ''}`} to="/" aria-label={`${store.name} home`}>
      <span className="brand-mark">M</span>
      <span className="brand-copy"><strong>{store.name.replace(/\s+Asian Grocery Shop$/i, '') || store.name}</strong><small>ASIAN GROCERY · INVERCARGILL</small></span>
    </Link>
  );
}

const fallbackImages: Record<string, string> = {
  noodles: '/images/fallback-noodles.svg',
  rice: '/images/golden-phoenix-thai-jasmine-rice-5kg.png',
  sauces: '/images/fallback-sauce.svg',
  frozen: '/images/fallback-frozen.svg',
  snacks: '/images/fallback-snacks.svg',
  drinks: '/images/fallback-drinks.svg',
  vegetables: '/images/fresh-shanghai-bok-choy-500g.png',
  ingredients: '/images/fallback-general.svg',
  household: '/images/fallback-general.svg',
};

export function ProductImage({ product, alt, className }: { product: Product; alt: string; className?: string }) {
  const fallback = fallbackImages[product.categoryId] ?? '/images/fallback-general.svg';
  const [source, setSource] = useState(product.imageUrl || fallback);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setSource(product.imageUrl || fallback);
    setFailed(false);
  }, [product.id, product.imageUrl, fallback]);
  function handleError() {
    if (source !== fallback) setSource(fallback);
    else setFailed(true);
  }
  return failed ? <span className={`image-fallback ${className ?? ''}`} aria-hidden="true"><Icon>image</Icon></span> :
    <img className={className} src={source} alt={alt} loading="lazy" onError={handleError} />;
}

export function PageIntro({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="page-intro">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { promotions, categories } = useStore();
  const promotion = getActivePromotion(product.id, promotions);
  const category = categories.find((item) => item.id === product.categoryId);
  return (
    <article className={`product-card ${compact ? 'product-card-compact' : ''}`}>
      <Link to={`/products/${product.id}`} className="product-photo" aria-label={`View ${product.name}`}>
        <ProductImage product={product} alt={product.name} />
        {product.isNew && <span className="pill pill-new">New</span>}
        {promotion && <span className="pill pill-sale">{promotion.badge}</span>}
        {!product.inStock && <span className="pill pill-unavailable">Out of stock</span>}
      </Link>
      <div className="product-card-copy">
        {!compact && <span className="product-brand">{product.brand}{category ? ` · ${category.name}` : ''}</span>}
        <Link className="product-name" to={`/products/${product.id}`}>{product.name}</Link>
        <div className="product-price-row">
          <strong>{currency.format(promotion?.salePrice ?? product.price)}</strong>
          {promotion && <del>{currency.format(product.price)}</del>}
        </div>
        <span className={`stock-label ${product.inStock ? 'stock-yes' : 'stock-no'}`}>
          <i />{product.inStock ? 'In Stock' : 'Out of Stock'}
        </span>
      </div>
    </article>
  );
}

export function ProductGrid({ products, compact = false }: { products: Product[]; compact?: boolean }) {
  if (!products.length) return <div className="empty-state"><Icon>inventory_2</Icon><h3>No products found</h3><p>Try changing your search or filters.</p></div>;
  return <div className={`product-grid ${compact ? 'product-grid-compact' : ''}`}>{products.map((product) => <ProductCard key={product.id} product={product} compact={compact} />)}</div>;
}

export function StoreNotice() {
  return <p className="demo-notice"><Icon>info</Icon> Demo information: prices, stock and opening hours are sample data and should be confirmed with the store.</p>;
}

export function StatusMessage({ message, error = false }: { message: string; error?: boolean }) {
  if (!message) return null;
  return <div role="status" className={`status-message ${error ? 'status-error' : 'status-success'}`}>{message}</div>;
}

export function ConfirmButton({ onClick, children, className = 'button button-danger' }: { onClick: () => void; children: React.ReactNode; className?: string }) {
  return <button type="button" className={className} onClick={() => {
    if (window.confirm('Are you sure? This action cannot be undone.')) onClick();
  }}>{children}</button>;
}
