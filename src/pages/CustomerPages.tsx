import { Link, useSearchParams, useParams } from 'react-router-dom';
import { currency, getActivePromotion } from '../data';
import { useStore } from '../context/StoreContext';
import { PageIntro, ProductGrid, ProductImage, Icon } from '../components/common';

const categoryIcons: Record<string, string> = {
  noodles: 'ramen_dining',
  rice: 'rice_bowl',
  sauces: 'liquor',
  frozen: 'ac_unit',
  snacks: 'cookie',
  drinks: 'local_cafe',
  vegetables: 'eco',
  ingredients: 'grocery',
  household: 'home',
};

function SectionTitle({ title, text, to, action }: { title: string; text?: string; to?: string; action?: string }) {
  return <div className="section-title"><div><h2>{title}</h2>{text && <p>{text}</p>}</div>{to && <Link className="text-link" to={to}>{action ?? 'View all'} <Icon>arrow_forward</Icon></Link>}</div>;
}

export function HomePage() {
  const { products, categories, store, promotions } = useStore();
  const arrivals = products.filter((product) => product.isNew).slice(0, 4);
  const specialProducts = promotions
    .filter((promotion) => getActivePromotion(promotion.productId, promotions))
    .map((promotion) => products.find((product) => product.id === promotion.productId))
    .filter((product): product is NonNullable<typeof product> => Boolean(product))
    .slice(0, 4);

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <span className="eyebrow"><Icon>location_on</Icon>{store.address.replace(/, New Zealand$/i, '')}</span>
          <h1>Everyday Asian groceries for Invercargill families</h1>
          <p>Browse our shelves of authentic noodles, fragrant jasmine rice, pantry sauces, frozen dumplings, snacks, and crisp Asian greens before you visit us in town.</p>
          <div className="hero-actions"><Link className="button button-primary" to="/products">Browse all products <Icon>arrow_forward</Icon></Link><Link className="button button-outline" to="/special-offers">View weekly specials</Link></div>
          <div className="hero-meta"><span><Icon>storefront</Icon>Local family-run shop</span><span><Icon>payments</Icon>Prices in NZD</span></div>
        </div>
        <div className="hero-image"><img src="/images/store-interior.svg" alt="Illustration of the shelves inside an Asian grocery shop" /></div>
      </section>
      <section className="content-section category-section">
        <SectionTitle title="Shop by category" text="Browse the everyday aisles stocked with trusted Asian brands." to="/products" action="All categories" />
        <div className="category-grid">{categories.map((category) => <Link to={`/products?category=${encodeURIComponent(category.id)}`} className="category-tile" key={category.id}><span className="category-icon"><Icon>{categoryIcons[category.id] ?? 'category'}</Icon></span><strong>{category.name}</strong><Icon className="category-arrow">arrow_forward</Icon></Link>)}</div>
      </section>
      <section className="content-section">
        <SectionTitle title="New arrivals" text="Freshly stocked on our Tay Street shelves this week." to="/new-arrivals" action="See all new arrivals" />
        <ProductGrid products={arrivals} compact />
      </section>
      <section className="content-section offers-section">
        <SectionTitle title="Special offers" text="A few in-store favourites at a special price." to="/special-offers" action="View all offers" />
        <ProductGrid products={specialProducts} compact />
      </section>
      <section className="visit-banner">
        <div><span className="eyebrow">Come say hello</span><h2>Visit us in Invercargill</h2><p>{store.address}</p><a href={`tel:${store.phone.replace(/[^\d+]/g, '')}`} className="button button-light"><Icon>call</Icon>Call {store.phone}</a></div>
        <span className="visit-icon"><Icon>location_on</Icon></span>
      </section>
    </div>
  );
}

export function ProductsPage() {
  const { products, categories } = useStore();
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const category = params.get('category') ?? '';
  const matchingProducts = products.filter((product) => {
    const categoryMatch = !category || product.categoryId === category;
    const term = search.trim().toLowerCase();
    const searchMatch = !term || [product.name, product.brand, product.description, categories.find((item) => item.id === product.categoryId)?.name].some((value) => value?.toLowerCase().includes(term));
    return categoryMatch && searchMatch;
  });

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  return (
    <div className="content-page">
      <PageIntro eyebrow="Our shelves" title="Product catalogue">
        Browse {products.length} sample products available at our 82 Tay Street store. All prices are shown in NZD.
      </PageIntro>
      <div className="catalogue-toolbar">
        <label className="filter-field"><span>Category</span><select value={category} onChange={(event) => updateParam('category', event.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label className="filter-field"><span>Search products</span><input value={search} onChange={(event) => updateParam('search', event.target.value)} placeholder="Search by name or brand..." /></label>
        {(category || search) && <button className="button button-quiet" onClick={() => setParams({})}>Clear filters</button>}
        <span className="result-count">Showing {matchingProducts.length} of {products.length} products</span>
      </div>
      <ProductGrid products={matchingProducts} />
    </div>
  );
}

export function ProductDetailsPage() {
  const { productId } = useParams();
  const { products, categories, promotions, store } = useStore();
  const product = products.find((item) => item.id === productId);
  if (!product) return <div className="content-page"><div className="empty-state"><Icon>search_off</Icon><h1>Product not found</h1><p>This product may have been removed from the catalogue.</p><Link className="button button-primary" to="/products">Back to products</Link></div></div>;
  const promotion = getActivePromotion(product.id, promotions);
  const category = categories.find((item) => item.id === product.categoryId);
  const related = products.filter((item) => item.id !== product.id && item.categoryId === product.categoryId).slice(0, 4);
  return (
    <div className="content-page">
      <Link to="/products" className="back-link"><Icon>arrow_back</Icon> Back to Product catalogue</Link>
      <div className="detail-layout">
        <div className="detail-photo"><ProductImage product={product} alt={product.name} />
          {!product.inStock && <span className="pill pill-unavailable">Out of stock</span>}
        </div>
        <div className="detail-copy">
          <span className="product-brand">{product.brand}{category ? ` · ${category.name}` : ''}</span>
          <h1>{product.name}</h1>
          <div className={`stock-label ${product.inStock ? 'stock-yes' : 'stock-no'}`}><i />{product.inStock ? 'In Stock' : 'Out of Stock'}</div>
          <div className="detail-prices"><strong>{currency.format(promotion?.salePrice ?? product.price)}</strong>{promotion && <><del>{currency.format(product.price)}</del><span className="pill pill-sale">{promotion.badge}</span></>}</div>
          <span className="tax-note">NZD (incl. GST) · Sample price, please confirm in store</span>
          <div className="detail-divider" />
          <h2>Product description</h2><p>{product.description || 'Ask our friendly team in store for more information about this product.'}</p>
          <dl className="product-facts"><div><dt>Category</dt><dd>{category?.name ?? 'Uncategorised'}</dd></div><div><dt>Brand</dt><dd>{product.brand || 'Not specified'}</dd></div><div><dt>Availability</dt><dd>{product.inStock ? 'Available in store' : 'Currently out of stock'}</dd></div></dl>
          <div className="store-availability"><Icon>storefront</Icon><div><strong>Available in store at 82 Tay Street</strong><p>Visit us at {store.address} or call <a href={`tel:${store.phone.replace(/[^\d+]/g, '')}`}>{store.phone}</a> to check shelf stock.</p></div></div>
        </div>
      </div>
      {related.length > 0 && <section className="content-section related-products"><div className="section-title"><h2>You may also like</h2></div><ProductGrid products={related} compact /></section>}
    </div>
  );
}

export function NewArrivalsPage() {
  const { products } = useStore();
  const arrivals = [...products.filter((product) => product.isNew)].sort((a, b) => b.arrivalDate.localeCompare(a.arrivalDate));
  return <div className="content-page"><PageIntro eyebrow="Just landed" title="New arrivals">Recently added groceries, snacks, and fresh greens now on shelves at 82 Tay Street.</PageIntro><ProductGrid products={arrivals} /></div>;
}

export function SpecialOffersPage() {
  const { products, promotions } = useStore();
  const offers = promotions.map((promotion) => ({ promotion, product: products.find((product) => product.id === promotion.productId) })).filter((item) => item.product && getActivePromotion(item.promotion.productId, promotions));
  return (
    <div className="content-page">
      <PageIntro eyebrow="In-store specials" title="Special offers">Promotional prices and dates are editable demo data. Check with the store to confirm availability and offer dates.</PageIntro>
      <div className="offers-list">{offers.map(({ promotion, product }) => product && <article className="offer-row" key={promotion.id}>
        <Link className="offer-photo product-photo" to={`/products/${product.id}`}><ProductImage product={product} alt={product.name} /></Link>
        <div className="offer-details"><span className="product-brand">{product.brand} · Ends {new Date(`${promotion.endDate}T12:00:00`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' })}</span><Link to={`/products/${product.id}`} className="product-name">{product.name}</Link><span className={`stock-label ${product.inStock ? 'stock-yes' : 'stock-no'}`}><i />{product.inStock ? 'In Stock' : 'Out of Stock'}</span></div>
        <div className="offer-price"><span className="pill pill-sale">{promotion.badge}</span><strong>{currency.format(promotion.salePrice)}</strong><del>{currency.format(product.price)}</del></div>
      </article>)}</div>
      {!offers.length && <div className="empty-state"><Icon>sell</Icon><h3>No active offers right now</h3><p>Check back soon for new in-store promotions.</p></div>}
    </div>
  );
}

export function AboutPage() {
  const { store } = useStore();
  const phone = store.phone.replace(/[^\d+]/g, '');
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`;
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(store.address)}&output=embed`;
  return (
    <div className="content-page about-page">
      <div className="about-intro">
        <div><span className="eyebrow">A local family store</span><h1>Serving the Invercargill community</h1><p>Million Coin Asian Grocery Shop is a neighbourhood store at 82 Tay Street in Invercargill. Find Asian pantry staples, fresh vegetables, frozen favourites, and cooking ingredients for your home.</p><p>Whether you are planning a weeknight stir-fry or looking for a favourite snack, our family is happy to help you find what you need.</p><a className="button button-primary" href={`tel:${phone}`}><Icon>call</Icon>Call the store</a></div>
        <img src="/images/storefront.svg" alt="Illustration of the Million Coin Asian Grocery Shop storefront" />
      </div>
      <section className="contact-section"><div className="section-title"><div><h2>Contact & opening hours</h2><p>Opening hours below are editable demo information. Please call to confirm before visiting.</p></div></div>
        <div className="contact-layout">
          <div className="contact-card">
            <div className="contact-item"><span className="contact-icon"><Icon>location_on</Icon></span><div><small>Store address</small><strong>{store.address}</strong></div></div>
            <div className="contact-item"><span className="contact-icon"><Icon>call</Icon></span><div><small>Phone</small><a href={`tel:${phone}`}><strong>{store.phone}</strong></a></div></div>
            {store.email && <div className="contact-item"><span className="contact-icon"><Icon>mail</Icon></span><div><small>Email</small><a href={`mailto:${store.email}`}><strong>{store.email}</strong></a></div></div>}
            <div className="hours-block"><h3>Demo opening hours</h3>{store.hours.map((hour) => <div className="hours-row" key={hour.label}><span>{hour.label}</span><strong>{hour.value}</strong></div>)}</div>
            <a className="text-link map-link" href={mapUrl} target="_blank" rel="noreferrer"><Icon>map</Icon>Open in Google Maps <Icon>open_in_new</Icon></a>
          </div>
          <div className="map-frame"><iframe title="Map showing 82 Tay Street, Invercargill" src={embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><a href={mapUrl} target="_blank" rel="noreferrer" className="map-caption"><Icon>location_on</Icon>Get directions <Icon>arrow_forward</Icon></a></div>
        </div>
      </section>
    </div>
  );
}
