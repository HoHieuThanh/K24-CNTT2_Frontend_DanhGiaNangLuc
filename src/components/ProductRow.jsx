
export default function ProductRow({ product, categories = [] }) {
  const isActive = product.status === 'active';
  const categoryName = categories.find((category) => category.id === product.category).name;

  return (
    <tr>
      <td data-label="Tên" className="product-name">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryName}</td>
      <td data-label="Giá" className="price-cell">{product.price} ₫</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? <span className="out-of-stock">Hết hàng</span> : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}>
          {isActive ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác" className="actions-cell">
        <button type="button" className="action-button edit-button" >Sửa</button>
        <button type="button" className="action-button delete-button" >Xoá</button>
      </td>
    </tr>
  );
}
