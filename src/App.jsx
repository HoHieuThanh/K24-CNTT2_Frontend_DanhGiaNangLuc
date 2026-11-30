import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProductForm from './components/ProductForm.jsx';
import ProductsPage from './components/ProductsPage.jsx';

export default function App() {
  const [toast, setToast] = useState('');

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/products" replace />} />
      <Route path="/products" element={<ProductsPage toast={toast} setToast={setToast} />} />
      <Route path="/products/new" element={<ProductForm setToast={setToast} />} />
      <Route path="/products/:id/edit" element={<ProductForm edit setToast={setToast} />} />
      <Route path="*" element={<Navigate to="/products" replace />} />
    </Routes>
  );
}
