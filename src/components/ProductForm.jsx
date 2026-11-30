import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';

const initialValues = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function validate(values) {
  const errors = {};
  const name = values.name.trim();
  if (name.length < 3 || name.length > 100) errors.name = 'Tên sản phẩm phải có từ 3 đến 100 ký tự.';
  if (!/^[A-Z]{3}\d{5}$/.test(values.sku)) errors.sku = 'SKU cần gồm 3 chữ in hoa theo sau bởi 5 chữ số (ví dụ ABC12345).';
  if (!values.category) errors.category = 'Vui lòng chọn một danh mục.';
  if (values.price === '' || !Number.isFinite(Number(values.price)) || Number(values.price) <= 0) {
    errors.price = 'Giá phải là một số lớn hơn 0.';
  }
  if (values.stock === '' || !Number.isInteger(Number(values.stock)) || Number(values.stock) < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm.';
  }
  return errors;
}

export default function ProductForm({ edit = false, setToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues);
  const [categories, setCategories] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [pageError, setPageError] = useState('');
  const [loading, setLoading] = useState(edit);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    let active = true;
    const loadFormData = async () => {
      setPageError('');
      try {
        const categoryRequest = api.get('/categories');
        const [categoryResponse, productResponse] = await Promise.all([
          categoryRequest,
          edit ? api.get(`/products/${id}`) : Promise.resolve(null),
        ]);
        if (!active) return;
        setCategories(categoryResponse.data || []);
        if (productResponse) {
          const product = productResponse.data;
          setValues({
            name: product.name ?? '',
            sku: product.sku ?? '',
            category: product.category ?? '',
            price: String(product.price ?? ''),
            stock: String(product.stock ?? ''),
            status: product.status ?? 'active',
          });
        }
      } catch (error) {
        if (!active) return;
        setPageError(error.response?.status === 404
          ? 'Không tìm thấy sản phẩm'
          : error.response?.data?.message || 'Không thể tải dữ liệu biểu mẫu.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFormData();
    return () => { active = false; };
  }, [edit, id]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: '' }));
    setPageError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;
    const errors = validate(values);
    setFieldErrors(errors);
    setPageError('');
    if (Object.keys(errors).length > 0) return;

    submittingRef.current = true;
    setSubmitting(true);
    const payload = {
      ...values,
      name: values.name.trim(),
      price: Number(values.price),
      stock: Number(values.stock),
    };
    try {
      if (edit) {
        await api.put(`/products/${id}`, payload);
        setToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        setToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (error) {
      const message = error.response?.data?.message || 'Không thể lưu sản phẩm. Vui lòng thử lại.';
      const field = error.response?.data?.field;
      if (error.response?.status === 404) {
        setPageError('Không tìm thấy sản phẩm');
      } else if (error.response?.status === 409 && !edit) {
        setFieldErrors((current) => ({ ...current, sku: message }));
      } else if (field) {
        setFieldErrors((current) => ({ ...current, [field]: message }));
      } else {
        setPageError(message);
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const field = (name) => fieldErrors[name]
    ? <p className={`field-error field-error-${name}`} data-testid={`field-error-${name}`} role="alert">{fieldErrors[name]}</p>
    : null;

  return (
    <>
      <header className="header">
        <p className="header-title">HomeChef Admin</p>
      </header>
      <main className="products-main form-main">
        <div className="form-heading">
          <h1 className="main-title">{edit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
          <Link className="back-link" to="/products">Quay lại danh sách</Link>
        </div>
        {pageError && <p className="error-message form-page-error" role="alert">{pageError}</p>}
        {loading ? (
          <p className="loading-state" role="status">Đang tải dữ liệu...</p>
        ) : (
          <form className="product-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="name">Tên sản phẩm</label>
              <input id="name" name="name" value={values.name} onChange={updateField} />
              {field('name')}
            </div>
            <div className="form-field">
              <label htmlFor="sku">SKU</label>
              <input id="sku" name="sku" value={values.sku} onChange={updateField} autoCapitalize="characters" />
              {field('sku')}
            </div>
            <div className="form-field">
              <label htmlFor="category">Danh mục</label>
              <select id="category" name="category" value={values.category} onChange={updateField}>
                <option value="">Chọn danh mục</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
              {field('category')}
            </div>
            <div className="form-field">
              <label htmlFor="price">Giá (₫)</label>
              <input id="price" name="price" type="number" min="0" step="any" value={values.price} onChange={updateField} />
              {field('price')}
            </div>
            <div className="form-field">
              <label htmlFor="stock">Tồn kho</label>
              <input id="stock" name="stock" type="number" min="0" step="1" value={values.stock} onChange={updateField} />
              {field('stock')}
            </div>
            <div className="form-field">
              <label htmlFor="status">Trạng thái</label>
              <select id="status" name="status" value={values.status} onChange={updateField}>
                <option value="active">Đang bày bán</option>
                <option value="inactive">Tạm ngưng bán</option>
              </select>
            </div>
            <div className="form-actions">
              <button className="submit-button" type="submit" disabled={submitting}>
                {submitting ? 'Đang lưu...' : 'Lưu sản phẩm'}
              </button>
              <Link className="cancel-link" to="/products">Huỷ</Link>
            </div>
          </form>
        )}
      </main>
    </>
  );
}
