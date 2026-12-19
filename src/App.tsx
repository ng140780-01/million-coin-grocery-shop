import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import CustomerLayout from './components/CustomerLayout';
import { AdminCategories, AdminDashboard, AdminLogin, AdminProducts, AdminPromotions, AdminSettings, ProductEditor } from './pages/AdminPages';
import { AboutPage, HomePage, NewArrivalsPage, ProductDetailsPage, ProductsPage, SpecialOffersPage } from './pages/CustomerPages';

export default function App() {
  const [signedIn, setSignedIn] = useState(() => sessionStorage.getItem('million-coin-admin') === 'signed-in');
  function signOut() {
    sessionStorage.removeItem('million-coin-admin');
    setSignedIn(false);
  }
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:productId" element={<ProductDetailsPage />} />
        <Route path="/new-arrivals" element={<NewArrivalsPage />} />
        <Route path="/special-offers" element={<SpecialOffersPage />} />
        <Route path="/about" element={<AboutPage />} />
      </Route>
      <Route path="/admin/login" element={signedIn ? <Navigate to="/admin" replace /> : <AdminLogin onLogin={() => setSignedIn(true)} />} />
      <Route path="/admin" element={signedIn ? <AdminLayout onSignOut={signOut} /> : <Navigate to="/admin/login" replace />}>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="products/new" element={<ProductEditor />} />
        <Route path="products/:productId/edit" element={<ProductEditor />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="promotions" element={<AdminPromotions />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
