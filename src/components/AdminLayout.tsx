import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Brand, Icon, StatusMessage } from './common';
import { useStore } from '../context/StoreContext';

const adminLinks = [
  { to: '/admin', label: 'Overview', icon: 'dashboard', end: true },
  { to: '/admin/products', label: 'Products', icon: 'inventory_2' },
  { to: '/admin/categories', label: 'Categories', icon: 'category' },
  { to: '/admin/promotions', label: 'Promotions', icon: 'sell' },
  { to: '/admin/settings', label: 'Store Settings', icon: 'storefront' },
];

export default function AdminLayout({ onSignOut }: { onSignOut: () => void }) {
  const { persistenceError } = useStore();
  const navigate = useNavigate();
  function signOut() {
    onSignOut();
    navigate('/admin/login');
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand"><Brand small /><span className="admin-tag">FAMILY ADMIN</span></div>
        <span className="protected-label"><Icon>lock</Icon> Protected demo area</span>
        <nav aria-label="Admin navigation">
          {adminLinks.map(({ to, label, icon, end }) => <NavLink key={to} to={to} end={end}><Icon>{icon}</Icon>{label}</NavLink>)}
        </nav>
        <div className="admin-sidebar-bottom">
          <a href="/" target="_blank" rel="noreferrer"><Icon>open_in_new</Icon>View customer website</a>
          <button onClick={signOut}><Icon>logout</Icon>Sign out</button>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-mobile-header"><Brand small /><button onClick={signOut}><Icon>logout</Icon><span>Sign out</span></button></header>
        <nav className="admin-mobile-nav" aria-label="Admin navigation">
          {adminLinks.map(({ to, label, icon, end }) => <NavLink key={to} to={to} end={end}><Icon>{icon}</Icon><span>{label}</span></NavLink>)}
        </nav>
        <div className="admin-content">{persistenceError && <StatusMessage message={persistenceError} error />}<Outlet /></div>
      </div>
    </div>
  );
}
