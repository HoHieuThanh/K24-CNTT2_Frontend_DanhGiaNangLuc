# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:** Hồ Hiểu Thanh
- **Lớp:** K24-CNTT2
- **Link repository:** https://github.com/HoHieuThanh/K24-CNTT2_Frontend_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 44f73f6
- **Phiên bản Node.js (gõ `node -v`):** v24.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [ ] 4.1.3. Định dạng dữ liệu
- [ ] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

- [ ] 4.2.1. Tải danh sách
- [ ] 4.2.2. Form thêm sản phẩm
- [ ] 4.2.3. Gửi form
- [ ] 4.2.4. Sửa sản phẩm
- [ ] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API bằng `npm run api:cham` và mở trang `/products`.
2. Nhập `noi` vào ô tìm kiếm rồi chờ hơn 450 ms để request tìm `noi` được gửi.
3. Trước khi request đó trả kết quả (API làm chậm từ khoá bắt đầu bằng `noi` khoảng 2,5 giây), thay từ khoá bằng `dao` và chờ hơn 450 ms.
4. Chờ kết quả tìm `dao` hiện ra, sau đó đợi request `noi` cũ trả kết quả.

```

Kết quả hiển thị:

```text
Kết quả `dao` hiện trước. Sau đó danh sách bị thay bằng các sản phẩm có tên/SKU khớp `noi`, dù ô tìm kiếm vẫn là `dao`.

```

Kết quả đúng:

```text
Khi ô tìm kiếm là `dao`, danh sách phải tiếp tục chỉ có các sản phẩm khớp `dao` (API trả tổng 24 sản phẩm với dữ liệu mặc định), không được bị request `noi` cũ ghi đè.

```

#### b) Vì sao hook hiển thị sai

Mỗi lần tham số đổi, hook tạo request mới nhưng không huỷ request cũ và cũng không kiểm tra request nào mới nhất. Vì vậy response `dao` về trước được hiển thị trước, rồi response `noi` về muộn vẫn gọi `setData` và `setTotal`, làm danh sách không còn khớp với từ khoá hiện tại. Hook mới huỷ request trước bằng `AbortController` và bỏ qua kết quả của request đã bị huỷ.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |

## Ghi chú (không tính điểm)

(Trường hợp biên em đã xử lý và cách xử lý, ví dụ từ khoá chỉ có khoảng trắng, page=-3, page=999 – xoá dòng này)
