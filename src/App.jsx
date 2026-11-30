// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
// Xoá đoạn return bên dưới khi bắt đầu làm bài.
export default function App() {
  return (
    <div>
      <header className="header">
        <p className="header-title">HomeChef Admin</p>
      </header>
      <main>
        <div className="main-header">
          <h1 className="main-title">Sản phẩm</h1>
          <button className="add-btn">Thêm sản phẩm</button>
        </div>
      </main>
    </div>
    
  );
}
