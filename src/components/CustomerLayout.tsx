import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Brand, Icon, StoreNotice } from './common';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Products' },
  { to: '/new-arrivals', label: 'New Arrivals' },
  { to: '/special-offers', label: 'Special Offers' },
  { to: '/about', label: 'About & Contact' },
];

export default function CustomerLayout() {
  const { store } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const phone = store.phone.replace(/[^\d+]/g, '');

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    navigate(`/products${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''}`);
    setMenuOpen(false);
  }

  return (
    <div className="customer-site">
      <div className="store-strip">
        <span><Icon>location_on</Icon>{store.address}</span>
        <span className="strip-hours"><Icon>schedule</Icon>Demo hours — confirm before visiting</span>
        <a href={`tel:${phone}`}><Icon>call</Icon>{store.phone}</a>
        <Link to="/admin/login" className="family-link">Family Admin</Link>
      </div>
      <header className="customer-header">
        <div className="customer-header-inner">
          <Brand />
          <form className="search-form" role="search" onSubmit={submitSearch}>
            <Icon>search</Icon>
            <input aria-label="Search products" placeholder="Search noodles, rice, sauces..." value={search} onChange={(event) => setSearch(event.target.value)} />
            {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')}>×</button>}
          </form>
          <button className="mobile-menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            <Icon>{menuOpen ? 'close' : 'menu'}</Icon>
          </button>
        </div>
        <nav className={`customer-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)}>{label}</NavLink>
          ))}
        </nav>
      </header>
      {store.announcement && (
        <div className="announcement"><Icon>campaign</Icon><span>{store.announcement}</span><Link to="/new-arrivals">See new arrivals <Icon>arrow_forward</Icon></Link></div>
      )}
      <main><Outlet /></main>
      <StoreNotice />
      <footer className="customer-footer">
        <div className="footer-main">
          <div><Brand small /><p>Your neighbourhood Asian grocery in Invercargill.</p></div>
          <div><h3>Visit us</h3><p>{store.address}</p><a href={`tel:${phone}`}>{store.phone}</a></div>
          <div><h3>Explore</h3><Link to="/products">Product catalogue</Link><Link to="/new-arrivals">New arrivals</Link><Link to="/special-offers">Special offers</Link><Link to="/about">About & contact</Link></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} {store.name}. All prices in NZD.</span><span>Sample information is editable demo data.</span></div>
      </footer>
    </div>
  );
}
