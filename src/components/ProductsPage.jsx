import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from './ProductTable.jsx';
import useProductSearch from '../hooks/useProductSearch.js';

export default function ProductsPage({ toast, setToast }) {
  const [categories, setCategories] = useState([]);
  const [queryInput, setQueryInput] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const requestedPage = Number(searchParams.get('page') || 1);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const { data: products, total, loading, error: errorMessage } = useProductSearch({
    q: query,
    category,
    status,
    page,
    limit: 15,
    refreshKey: retryCount,
  });
  const pageCount = Math.max(1, Math.ceil(total / 15));
  const currentParamsRef = useRef(searchParams);
  currentParamsRef.current = searchParams;

  useEffect(() => {
    let active = true;
    api.get('/categories')
      .then((response) => { if (active) setCategories(response.data || []); })
      .catch(() => { if (active) setCategories([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setQueryInput(query);
  }, [query]);

  useEffect(() => {
    if (queryInput === query) return undefined;
    const timeout = window.setTimeout(() => {
      const next = new URLSearchParams(currentParamsRef.current);
      if (queryInput.trim()) next.set('q', queryInput.trim());
      else next.delete('q');
      next.set('page', '1');
      setSearchParams(next);
    }, 450);
    return () => window.clearTimeout(timeout);
  }, [queryInput, query, setSearchParams]);

  useEffect(() => {
    if (!searchParams.has('page') || page !== requestedPage) {
      const next = new URLSearchParams(searchParams);
      next.set('page', String(page));
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, page, requestedPage, setSearchParams]);

  useEffect(() => {
    if (!loading && !errorMessage && page > pageCount) {
      const next = new URLSearchParams(searchParams);
      next.set('page', String(pageCount));
      setSearchParams(next, { replace: true });
    }
  }, [loading, errorMessage, page, pageCount, searchParams, setSearchParams]);

  const updateFilters = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    next.set('page', '1');
    setSearchParams(next);
  };

  const updatePage = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next);
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(''), 3000);
    return () => window.clearTimeout(timeout);
  }, [toast, setToast]);

  const confirmDelete = async () => {
    if (!productToDelete || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/products/${productToDelete.id}`);
      setToast('Đã xoá sản phẩm');
      setProductToDelete(null);
      setRetryCount((count) => count + 1);
      if (products.length === 1 && page > 1) updatePage(page - 1);
    } catch (error) {
      setDeleteError(error.response?.data?.message || 'Không thể xoá sản phẩm.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <header className="header">
        <p className="header-title">HomeChef Admin</p>
      </header>
      <main className="products-main">
        <div className="main-header">
          <h1 className="main-title">Sản phẩm</h1>
          <Link className="add-button" to="/products/new">Thêm sản phẩm</Link>
        </div>

        <section className="product-filters" aria-label="Tìm kiếm và lọc sản phẩm">
          <label className="search-field" htmlFor="search-input">
            <span>Tìm kiếm</span>
            <input
              id="search-input"
              className="search-input"
              type="search"
              placeholder="Tìm theo tên hoặc SKU"
              value={queryInput}
              onChange={(event) => setQueryInput(event.target.value)}
            />
          </label>
          <label className="filter-field" htmlFor="category-filter">
            <span>Danh mục</span>
            <select id="category-filter" className="category-filter" value={category} onChange={(event) => updateFilters({ category: event.target.value })}>
              <option value="">Tất cả</option>
              {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="filter-field" htmlFor="status-filter">
            <span>Trạng thái</span>
            <select id="status-filter" className="status-filter statusfilter" value={status} onChange={(event) => updateFilters({ status: event.target.value })}>
              <option value="">Tất cả</option>
              <option value="active">Đang bày bán</option>
              <option value="inactive">Tạm ngưng bán</option>
            </select>
          </label>
        </section>

        {toast && <div className="toast-message" role="status">{toast}</div>}
        {loading ? (
          <p className="loading-state" role="status">Đang tải sản phẩm...</p>
        ) : errorMessage ? (
          <div className="error-message" role="alert">
            <span>{errorMessage}</span>
            <button className="retry-button" type="button" onClick={() => setRetryCount((n) => n + 1)}>
              Thử lại
            </button>
          </div>
        ) : products.length === 0 ? (
          <p className="empty-state">Chưa có sản phẩm nào.</p>
        ) : (
          <ProductTable
            products={products}
            categories={categories}
            onDelete={(product) => {
              setDeleteError('');
              setProductToDelete(product);
            }}
          />
        )}

        {!loading && !errorMessage && total > 0 && (
          <nav className="pagination" aria-label="Phân trang sản phẩm">
            <button className="page-prev" type="button" disabled={page <= 1} onClick={() => updatePage(page - 1)}>
              Trước
            </button>
            <span className="page-current" aria-live="polite">{page} / {pageCount}</span>
            <button className="page-next" type="button" disabled={page >= pageCount} onClick={() => updatePage(page + 1)}>
              Tiếp
            </button>
          </nav>
        )}

        {productToDelete && (
          <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) setProductToDelete(null);
          }}>
            <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
              <h2 id="confirm-title">Xoá sản phẩm?</h2>
              <p>Bạn có chắc muốn xoá “{productToDelete.name}” không?</p>
              {deleteError && <p className="dialog-error" role="alert">{deleteError}</p>}
              <div className="dialog-actions">
                <button className="confirm-no" type="button" disabled={deleting} onClick={() => setProductToDelete(null)}>
                  Huỷ
                </button>
                <button className="confirm-yes" type="button" disabled={deleting} onClick={confirmDelete}>
                  {deleting ? 'Đang xoá...' : 'Đồng ý'}
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </>
  );
}
