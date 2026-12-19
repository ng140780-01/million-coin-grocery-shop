import { useMemo, useState, type FormEvent, type ChangeEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { currency, todayLocalISO } from '../data';
import { useStore } from '../context/StoreContext';
import type { Category, Product, Promotion, StoreSettings } from '../types';
import { Icon, ProductImage, StatusMessage } from '../components/common';

function makeId(label: string) {
  return `${label.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
}

function AdminPageTitle({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="admin-page-title"><div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

export function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  function submit(event: FormEvent) {
    event.preventDefault();
    if (username.trim() !== 'family' || password !== 'millioncoin') {
      setError('Those demo credentials did not match. Please try again.');
      return;
    }
    sessionStorage.setItem('million-coin-admin', 'signed-in');
    onLogin();
  }
  return (
    <main className="login-page">
      <Link to="/" className="back-link"><Icon>arrow_back</Icon> Back to customer website</Link>
      <section className="login-card">
        <div className="login-mark"><Icon>lock</Icon></div>
        <span className="eyebrow">Family admin</span><h1>Welcome back</h1>
        <p>Sign in to manage the store catalogue and information.</p>
        <div className="demo-credentials"><strong>Demo login credentials</strong><span>Username: <b>family</b></span><span>Password: <b>millioncoin</b></span><small>This frontend-only sign-in is for the prototype and is not production security.</small></div>
        <form className="form-stack" onSubmit={submit}>
          <label>Username<input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} /></label>
          <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {error && <StatusMessage message={error} error />}
          <button className="button button-primary button-full" type="submit">Sign in <Icon>arrow_forward</Icon></button>
        </form>
      </section>
    </main>
  );
}

export function AdminDashboard() {
  const { products, categories, promotions, store, setStore } = useStore();
  const [saved, setSaved] = useState('');
  const [form, setForm] = useState(store);
  const activePromotions = promotions.filter((offer) => offer.startDate <= todayLocalISO() && offer.endDate >= todayLocalISO());
  const inStock = products.filter((product) => product.inStock).length;
  function saveSettings(event: FormEvent) {
    event.preventDefault();
    setStore(form);
    setSaved('Store details and homepage announcement saved.');
    window.setTimeout(() => setSaved(''), 3500);
  }
  return (
    <div>
      <AdminPageTitle title="Store overview" description="Welcome back. Manage products, categories, specials, and store information." action={<Link className="button button-primary" to="/admin/products/new"><Icon>add</Icon>Add new product</Link>} />
      <div className="stats-grid">
        <article className="stat-card"><span className="stat-icon"><Icon>inventory_2</Icon></span><span>Total products</span><strong>{products.length}</strong><small>{inStock} marked in stock</small></article>
        <article className="stat-card"><span className="stat-icon"><Icon>category</Icon></span><span>Categories</span><strong>{categories.length}</strong><small>Active grocery aisles</small></article>
        <article className="stat-card"><span className="stat-icon stat-warning"><Icon>warning</Icon></span><span>Out of stock</span><strong>{products.length - inStock}</strong><small>Review availability</small></article>
        <article className="stat-card"><span className="stat-icon"><Icon>sell</Icon></span><span>Active promotions</span><strong>{activePromotions.length}</strong><small>Sample date-based offers</small></article>
      </div>
      <div className="dashboard-grid">
        <section className="admin-panel">
          <div className="panel-heading"><div><h2>Active promotions</h2><p>Current in-store special offers</p></div><Link to="/admin/promotions" className="text-link">Manage offers <Icon>arrow_forward</Icon></Link></div>
          {activePromotions.length ? <div className="dashboard-offers">{activePromotions.map((offer) => {
            const product = products.find((item) => item.id === offer.productId);
            return product ? <div className="dashboard-offer" key={offer.id}><ProductImage product={product} alt="" /><div><strong>{product.name}</strong><small>{offer.startDate} – {offer.endDate}</small></div><span><del>{currency.format(product.price)}</del><b>{currency.format(offer.salePrice)}</b></span></div> : null;
          })}</div> : <p className="muted-copy">There are no promotions active today.</p>}
        </section>
        <section className="admin-panel">
          <div className="panel-heading"><div><h2>Store info & announcement</h2><p>Shown on your customer website</p></div></div>
          <form onSubmit={saveSettings} className="form-stack">
            <label>Homepage announcement<textarea required rows={3} value={form.announcement} onChange={(event) => setForm({ ...form, announcement: event.target.value })} /></label>
            <label>Phone<input required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
            <label>Store address<input required value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></label>
            {saved && <StatusMessage message={saved} />}
            <button type="submit" className="button button-primary">Save store details</button>
          </form>
        </section>
      </div>
      <p className="admin-demo-note"><Icon>info</Icon> This prototype stores data in this browser only. Product prices, stock, hours and sample content are unverified demo data.</p>
    </div>
  );
}

export function AdminProducts() {
  const { products, categories, promotions, setProducts, setPromotions } = useStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [stock, setStock] = useState('');
  const filtered = products.filter((product) => {
    const term = search.trim().toLowerCase();
    return (!term || `${product.name} ${product.brand}`.toLowerCase().includes(term)) &&
      (!category || product.categoryId === category) &&
      (!stock || product.inStock === (stock === 'in'));
  });
  function deleteProduct(product: Product) {
    if (!window.confirm(`Are you sure you want to delete "${product.name}"? This cannot be undone.`)) return;
    setProducts(products.filter((item) => item.id !== product.id));
    setPromotions(promotions.filter((offer) => offer.productId !== product.id));
  }
  return (
    <div>
      <AdminPageTitle title="Manage products" description={`Add, edit, or update stock availability for ${products.length} sample products.`} action={<Link to="/admin/products/new" className="button button-primary"><Icon>add</Icon>Add product</Link>} />
      <div className="admin-toolbar">
        <label className="search-control"><Icon>search</Icon><input aria-label="Search products" placeholder="Search by product name or brand..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        <select aria-label="Filter by stock status" value={stock} onChange={(event) => setStock(event.target.value)}><option value="">All stock statuses</option><option value="in">In Stock</option><option value="out">Out of Stock</option></select>
        <span className="result-count">{filtered.length} products</span>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price (NZD)</th><th>Availability</th><th>Actions</th></tr></thead>
          <tbody>{filtered.map((product) => <tr key={product.id}>
            <td><div className="table-product"><ProductImage product={product} alt="" /><div><strong>{product.name}</strong><small>{product.brand}{product.isNew ? ' · New arrival' : ''}</small></div></div></td>
            <td>{categories.find((item) => item.id === product.categoryId)?.name ?? 'Uncategorised'}</td>
            <td>{currency.format(product.price)}</td><td><span className={`stock-label ${product.inStock ? 'stock-yes' : 'stock-no'}`}><i />{product.inStock ? 'In Stock' : 'Out of Stock'}</span></td>
            <td><div className="table-actions"><Link to={`/admin/products/${product.id}/edit`} className="button button-small button-outline">Edit</Link><button className="button button-small button-danger-outline" onClick={() => deleteProduct(product)}>Delete</button></div></td>
          </tr>)}</tbody>
        </table>
        {!filtered.length && <div className="table-empty">No products match those filters.</div>}
      </div>
      <p className="admin-demo-note"><Icon>info</Icon> Sample product data is for demonstration. Confirm prices and stock in store.</p>
    </div>
  );
}

const blankProduct: Omit<Product, 'id'> = {
  name: '', brand: '', categoryId: '', price: Number.NaN, description: '', inStock: true, isNew: false, imageUrl: '', arrivalDate: '',
};

export function ProductEditor() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { products, categories, setProducts } = useStore();
  const existing = products.find((product) => product.id === productId);
  const [form, setForm] = useState<Omit<Product, 'id'>>(() => existing ? { ...existing } : { ...blankProduct, categoryId: categories[0]?.id ?? '' });
  const [error, setError] = useState('');
  const [fileError, setFileError] = useState('');
  const [saving, setSaving] = useState(false);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFileError('Choose an image file in JPG, PNG, or WebP format.');
      return;
    }
    if (file.size > 1_500_000) {
      setFileError('Choose an image smaller than 1.5 MB so it can be stored in this browser.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        const preview = new Image();
        preview.onload = () => {
          setForm((current) => ({ ...current, imageUrl: dataUrl }));
          setFileError('');
        };
        preview.onerror = () => setFileError('The selected file is not a valid image. Please choose another photo.');
        preview.src = dataUrl;
      } else setFileError('The selected photo could not be read. Please choose another image.');
    };
    reader.onerror = () => setFileError('The selected photo could not be read. Please choose another image.');
    reader.readAsDataURL(file);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    if (!categories.some((category) => category.id === form.categoryId)) {
      setError('Choose a product category before saving.');
      return;
    }
    if (!Number.isFinite(form.price) || form.price < 0) {
      setError('Enter a valid product price of zero or more.');
      return;
    }
    if (form.isNew && !form.arrivalDate) {
      setError('Add an arrival date for a product marked as a new arrival.');
      return;
    }
    setSaving(true);
    const savedProduct: Product = { ...form, id: existing?.id ?? makeId(form.name) };
    setProducts(existing ? products.map((product) => product.id === existing.id ? savedProduct : product) : [savedProduct, ...products]);
    navigate('/admin/products');
  }

  return (
    <div className="editor-page">
      <Link to="/admin/products" className="back-link"><Icon>arrow_back</Icon> Back to Manage products</Link>
      <AdminPageTitle title={existing ? 'Edit product' : 'Add product'} description="Product details are shared with the customer-facing catalogue." />
      <form className="editor-form admin-panel" onSubmit={submit}>
        <div className="photo-upload">
          <div className={`upload-preview ${form.imageUrl ? 'has-photo' : ''}`}>{form.imageUrl ? <img src={form.imageUrl} alt="Product preview" onError={(event) => { event.currentTarget.hidden = true; }} /> : <Icon>image</Icon>}</div>
          <div><h2>Product photo</h2><p>Choose an image from your device. JPG, PNG or WebP, up to 1.5 MB.</p><label className="button button-outline upload-button"><Icon>photo_camera</Icon>Take photo or choose photo<input type="file" accept="image/*" capture="environment" onChange={choosePhoto} /></label>{fileError && <span className="field-error">{fileError}</span>}</div>
        </div>
        <div className="form-grid">
          <label className="field-wide">Product name<input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label>Brand<input required maxLength={60} value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} /></label>
          <label>Category<select required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <label>Price (NZD)<div className="input-prefix"><span>$</span><input type="number" min="0" step="0.01" required value={Number.isFinite(form.price) ? form.price : ''} onChange={(event) => setForm({ ...form, price: event.target.value ? Number(event.target.value) : Number.NaN })} /></div></label>
          <label>Stock availability<select value={form.inStock ? 'yes' : 'no'} onChange={(event) => setForm({ ...form, inStock: event.target.value === 'yes' })}><option value="yes">In Stock</option><option value="no">Out of Stock</option></select></label>
          <label className="field-wide">Product description<textarea rows={4} maxLength={700} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          <label className="checkbox-field field-wide"><input type="checkbox" checked={form.isNew} onChange={(event) =>           setForm({ ...form, isNew: event.target.checked, arrivalDate: event.target.checked ? (form.arrivalDate || todayLocalISO()) : form.arrivalDate })} /><span><strong>Feature in “New arrivals”</strong><small>Show this product on the customer new arrivals page.</small></span></label>
          {form.isNew && <label>Arrival date<input type="date" required value={form.arrivalDate} onChange={(event) => setForm({ ...form, arrivalDate: event.target.value })} /></label>}
        </div>
        {error && <StatusMessage message={error} error />}
        <div className="form-actions"><Link className="button button-quiet" to="/admin/products">Cancel</Link><button disabled={saving} className="button button-primary" type="submit">{existing ? 'Save changes' : 'Save product'}</button></div>
      </form>
    </div>
  );
}

export function AdminCategories() {
  const { categories, products, setCategories, setProducts } = useStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  function addCategory(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    if (categories.some((category) => category.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('A category with that name already exists.');
      return;
    }
    setCategories([...categories, { id: makeId(trimmed), name: trimmed, description: description.trim() }]);
    setName(''); setDescription(''); setError(''); setMessage('Category added.');
  }
  function saveEdit(category: Category) {
    const trimmed = editName.trim();
    if (!trimmed) { setError('Category name cannot be empty.'); return; }
    if (categories.some((item) => item.id !== category.id && item.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('A category with that name already exists.');
      return;
    }
    setCategories(categories.map((item) => item.id === category.id ? { ...item, name: trimmed, description: editDescription.trim() } : item));
    setEditing(null); setError(''); setMessage('Category updated.');
  }
  function deleteCategory(category: Category) {
    if (categories.length <= 1) { setError('Keep at least one category in the catalogue.'); return; }
    const reassignment = categories.find((item) => item.id !== category.id);
    if (!reassignment) return;
    if (!window.confirm(`Delete "${category.name}"? Products in this category will move to "${reassignment.name}".`)) return;
    setProducts(products.map((product) => product.categoryId === category.id ? { ...product, categoryId: reassignment.id } : product));
    setCategories(categories.filter((item) => item.id !== category.id));
    setError(''); setMessage(`Category deleted. Its products were moved to ${reassignment.name}.`);
  }
  return (
    <div>
      <AdminPageTitle title="Category management" description={`Organise how products appear on the customer website. ${categories.length} active categories.`} />
      <div className="admin-panel category-create">
        <h2>Add new category</h2><p>Create a grocery aisle for the product catalogue.</p>
        <form className="category-form" onSubmit={addCategory}>
          <label>Category name<input required maxLength={60} placeholder="e.g., Tea & Matcha" value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>Short description<input maxLength={140} placeholder="A short description for shoppers" value={description} onChange={(event) => setDescription(event.target.value)} /></label>
          <button className="button button-primary" type="submit"><Icon>add</Icon>Add category</button>
        </form>
        {error && <StatusMessage message={error} error />}{message && <StatusMessage message={message} />}
      </div>
      <section className="admin-panel category-list">
        <div className="panel-heading"><div><h2>Categories</h2><p>Product counts update automatically.</p></div></div>
        {categories.map((category) => {
          const count = products.filter((product) => product.categoryId === category.id).length;
          return <div className="category-row" key={category.id}>
            {editing === category.id ? <div className="category-edit-fields"><input aria-label="Category name" value={editName} onChange={(event) => setEditName(event.target.value)} /><input aria-label="Category description" value={editDescription} onChange={(event) => setEditDescription(event.target.value)} /><button className="button button-small button-primary" onClick={() => saveEdit(category)}>Save</button><button className="button button-small button-quiet" onClick={() => setEditing(null)}>Cancel</button></div> :
              <><div className="category-row-name"><span className="category-icon"><Icon>category</Icon></span><div><strong>{category.name}</strong><small>{category.description || 'No description'}</small></div></div><span className="category-count">{count} {count === 1 ? 'product' : 'products'}</span><div className="table-actions"><button className="button button-small button-outline" onClick={() => { setEditing(category.id); setEditName(category.name); setEditDescription(category.description); setError(''); }}>Edit</button><button className="button button-small button-danger-outline" onClick={() => deleteCategory(category)}>Delete</button></div></>}
          </div>;
        })}
      </section>
    </div>
  );
}

const dateToday = todayLocalISO();
const defaultEnd = new Date();
defaultEnd.setDate(defaultEnd.getDate() + 7);
const defaultEndDate = todayLocalISO(defaultEnd);

export function AdminPromotions() {
  const { products, promotions, store, setPromotions, setStore } = useStore();
  const [productId, setProductId] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [badge, setBadge] = useState('');
  const [startDate, setStartDate] = useState(dateToday);
  const [endDate, setEndDate] = useState(defaultEndDate);
  const [announcement, setAnnouncement] = useState(store.announcement);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const availableProducts = useMemo(() => products.filter((product) => productId === product.id || !promotions.some((offer) => offer.productId === product.id && offer.id !== editing)), [products, promotions, productId, editing]);
  function publish(event: FormEvent) {
    event.preventDefault(); setError(''); setMessage('');
    const selectedProduct = products.find((product) => product.id === productId);
    const price = Number(salePrice);
    if (!selectedProduct) { setError('Choose a product for this offer.'); return; }
    if (!Number.isFinite(price) || price < 0 || price >= selectedProduct.price) { setError('Sale price must be greater than or equal to $0 and lower than the regular price.'); return; }
    if (!startDate || !endDate || endDate < startDate) { setError('Choose valid dates. The end date must be on or after the start date.'); return; }
    const label = badge.trim() || `Save ${currency.format(selectedProduct.price - price)}`;
    const promotion: Promotion = { id: editing ?? makeId('offer'), productId, salePrice: price, badge: label, startDate, endDate };
    setPromotions(editing ? promotions.map((item) => item.id === editing ? promotion : item) : [...promotions, promotion]);
    resetForm(); setMessage(editing ? 'Promotion updated.' : 'Promotion published.');
  }
  function resetForm() {
    setEditing(null); setProductId(''); setSalePrice(''); setBadge(''); setStartDate(dateToday); setEndDate(defaultEndDate);
  }
  function editOffer(offer: Promotion) {
    setEditing(offer.id); setProductId(offer.productId); setSalePrice(String(offer.salePrice)); setBadge(offer.badge); setStartDate(offer.startDate); setEndDate(offer.endDate); setError('');
  }
  function endOffer(offer: Promotion) {
    if (!window.confirm('End this promotion now? It will no longer appear on the customer website.')) return;
    setPromotions(promotions.filter((item) => item.id !== offer.id));
    if (editing === offer.id) resetForm();
    setMessage('Promotion ended.');
  }
  function saveBanner(event: FormEvent) {
    event.preventDefault();
    setStore({ ...store, announcement: announcement.trim() });
    setMessage('Homepage announcement updated.');
  }
  return (
    <div>
      <AdminPageTitle title="Promotions management" description="Set discounted prices, promotion dates, and the homepage announcement banner." />
      <section className="admin-panel announcement-admin">
        <div className="panel-heading"><div><h2><Icon>campaign</Icon> Homepage promotional banner</h2><p>Shown at the top of the customer website.</p></div></div>
        <form className="banner-form" onSubmit={saveBanner}><label>Banner message<textarea rows={2} maxLength={240} value={announcement} onChange={(event) => setAnnouncement(event.target.value)} placeholder="Write an announcement for your customers..." /></label><button className="button button-outline" type="submit">Update banner</button></form>
      </section>
      <section className="admin-panel promotion-create">
        <div className="panel-heading"><div><h2>{editing ? 'Edit special offer' : 'Create special offer'}</h2><p>Offer prices display while the promotion dates are active.</p></div></div>
        <form onSubmit={publish} className="promotion-form">
          <label className="field-wide">Select product<select required value={productId} onChange={(event) => setProductId(event.target.value)}><option value="">Choose a product…</option>{availableProducts.map((product) => <option value={product.id} key={product.id}>{product.name} (Regular {currency.format(product.price)})</option>)}</select></label>
          <label>Sale price (NZD)<div className="input-prefix"><span>$</span><input required type="number" min="0" step="0.01" value={salePrice} onChange={(event) => setSalePrice(event.target.value)} /></div></label>
          <label>Badge label<input maxLength={35} placeholder="e.g., Save $2.00" value={badge} onChange={(event) => setBadge(event.target.value)} /></label>
          <label>Start date<input type="date" required value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label>
          <label>End date<input type="date" required min={startDate} value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label>
          {error && <div className="field-wide"><StatusMessage message={error} error /></div>}
          <div className="form-actions field-wide"><button className="button button-primary" type="submit"><Icon>sell</Icon>{editing ? 'Save offer' : 'Publish special offer'}</button>{editing && <button className="button button-quiet" type="button" onClick={resetForm}>Cancel edit</button>}</div>
        </form>
      </section>
      {message && <StatusMessage message={message} />}
      <section className="admin-panel promotion-list">
        <div className="panel-heading"><div><h2>All promotions</h2><p>{promotions.length} offers in the promotion list.</p></div></div>
        {!promotions.length && <p className="muted-copy">No promotions have been created.</p>}
        {promotions.map((offer) => {
          const product = products.find((item) => item.id === offer.productId);
          if (!product) return null;
          const active = offer.startDate <= dateToday && offer.endDate >= dateToday;
          return <article className="promotion-row" key={offer.id}>
            <ProductImage product={product} alt="" /><div className="promotion-product"><strong>{product.name}</strong><small>{offer.startDate} – {offer.endDate} · {active ? 'Active' : offer.endDate < dateToday ? 'Ended' : 'Scheduled'}</small></div>
            <div className="promotion-prices"><span>{currency.format(offer.salePrice)}</span><del>{currency.format(product.price)}</del><small>{offer.badge}</small></div>
            <div className="table-actions"><button className="button button-small button-outline" onClick={() => editOffer(offer)}>Edit</button><button className="button button-small button-danger-outline" onClick={() => endOffer(offer)}>End offer</button></div>
          </article>;
        })}
      </section>
    </div>
  );
}

export function AdminSettings() {
  const { store, setStore } = useStore();
  const [form, setForm] = useState<StoreSettings>(store);
  const [message, setMessage] = useState('');
  function updateHours(index: number, value: string) {
    setForm((current) => ({ ...current, hours: current.hours.map((hour, i) => i === index ? { ...hour, value } : hour) }));
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    setStore(form);
    setMessage('Store settings saved and published to the customer website.');
    window.setTimeout(() => setMessage(''), 3500);
  }
  return (
    <div>
      <AdminPageTitle title="Store settings" description="Changes saved here update the header, footer, and Contact page on the customer website." />
      <form onSubmit={submit} className="admin-panel settings-form">
        <div className="panel-heading"><div><h2>Store information</h2><p>Contact details and hours are displayed to customers.</p></div></div>
        <label>Store name<input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <div className="form-grid">
          <label>Phone number<input required type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
          <label>Email address<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
          <label className="field-wide">Street address<input required value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></label>
        </div>
        <div className="settings-hours"><h3>Opening hours <span className="demo-inline">editable demo data</span></h3>{form.hours.map((hour, index) => <label key={hour.label}><span>{hour.label}</span><input value={hour.value} onChange={(event) => updateHours(index, event.target.value)} /></label>)}</div>
        <div className="form-actions">{message && <StatusMessage message={message} />}<button type="submit" className="button button-primary">Save store settings</button></div>
        <p className="admin-demo-note"><Icon>info</Icon> Opening hours have not been verified. This demo stores changes only in this browser.</p>
      </form>
    </div>
  );
}
