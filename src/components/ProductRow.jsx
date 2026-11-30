import { useNavigate } from 'react-router-dom';

export default function ProductRow({ product, categories = [], onDelete }) {
  const navigate = useNavigate();
  const isActive = product.status === 'active';
  const formattedPrice = new Intl.NumberFormat('vi-VN').format(product.price);
  const categoryName = categories.find((category) => category.id === product.category)?.name || product.category;

  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="product-name">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryName}</td>
      <td data-label="Giá" className="price-cell">{formattedPrice} ₫</td>
      <td data-label="Tồn kho">
        {product.stock === 0
          ? <span className="out-of-stock">Cháy hàng</span>
          : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span data-testid="product-status" className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}>
          {isActive ? 'Đang bày bán' : 'Tạm ngưng bán'}
        </span>
      </td>
      <td data-label="Thao tác" className="actions-cell">
        <button type="button" className="action-button edit-button" onClick={() => navigate(`/products/${product.id}/edit`)}>Sửa</button>
        <button type="button" className="action-button delete-button" onClick={() => onDelete?.(product)}>Xoá</button>
      </td>
    </tr>
  );
}
