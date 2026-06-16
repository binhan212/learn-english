# 🌸 English Chibi - Học Tiếng Anh Phong Cách Chibi

Website học tiếng Anh giao diện chibi, dùng **Google Sheets** làm database.

## 🚀 Dùng nhanh (không cần Google Sheets)

Mở `index.html` trong trình duyệt. Dữ liệu lưu trong localStorage, có sẵn mẫu để test.

---

## 🔗 Cài đặt Google Sheets (đồng bộ online)

### Bước 1: Tạo cấu trúc sheet

Trong Google Sheet, tạo 4 tab với tên **viết thường, chính xác**:

| Tab | Các cột (header dòng 1) |
|-----|------------------------|
| `vocabulary` | id \| word \| meaning \| example \| category \| lesson \| learned \| date |
| `grammar` | id \| title \| structure \| explanation \| example \| lesson \| date |
| `categories` | id \| name \| description \| color |
| `lessons` | id \| title \| description |

### Bước 2: Deploy Apps Script ⚠️ QUAN TRỌNG NHẤT

1. Sheet > **Tiện ích > Apps Script**
2. Xóa code mặc định, copy toàn bộ `CODE.gs` vào
3. Nhấn **Lưu** (Ctrl+S)
4. **Deploy > New Deployment > Web App**
5. Cấu hình:
   - **Execute as:** Me
   - **Who has access: ANYONE** ← PHẢI chọn "Anyone"
6. **Deploy** > Authorize
7. **Copy URL** (dạng `https://script.google.com/macros/s/.../exec`)

> 🔴 Nếu chọn "Only myself" hoặc "Anyone with Google account" → fetch bị redirect login → **KHÔNG hoạt động!**

### Bước 3: Kiểm tra kết nối

Dán URL Apps Script + `?action=test` vào trình duyệt:

```
https://script.google.com/macros/s/.../exec?action=test
```

- ✅ Thấy JSON `{"ok":true,...}` → kết nối OK
- ❌ Redirect sang login Google → **chưa deploy đúng**, làm lại Bước 2

### Bước 4: Kết nối website

1. Mở `js/config.js`
2. Dán URL Apps Script:
   ```js
   APPS_SCRIPT_URL: 'https://script.google.com/macros/s/.../exec',
   ```
3. Đổi `USE_LOCAL: false`
4. Refresh site → header hiện badge **☁️ Sheet** màu xanh = thành công

### Cách khác: Publish sheet (chỉ đọc, đơn giản hơn)

1. Sheet > File > Share > **Publish to web**
2. Chọn từng tab, format "Comma-separated values (.csv)", Publish
3. Website tự động thử đọc từ published CSV nếu Apps Script lỗi

> Với cách này chỉ đọc được, không ghi ngược lên sheet. Dữ liệu mới lưu vào localStorage.

---

## 🐛 Troubleshooting

| Triệu chứng | Nguyên nhân | Cách sửa |
|------------|-------------|---------|
| Header hiện "💻 Máy" | Chưa kết nối được sheet | Kiểm tra Bước 3 (test URL) |
| Mở Console (F12) thấy "redirect" | Apps Script chưa deploy "Anyone" | Làm lại Bước 2 |
| Có kết nối nhưng không thấy data | Tên tab sheet không khớp | Tab phải tên đúng: `vocabulary`, `grammar`, `categories`, `lessons` (viết thường) |
| Có data nhưng "Chưa có từ mới hôm nay" | Cột `date` trong sheet khác định dạng `YYYY-MM-DD` | Sửa định dạng ngày |

---

## 📱 Tính năng

| Trang | Mô tả |
|-------|-------|
| 🏠 Trang chủ | Stats, streak học tập, từ mới hôm nay |
| 📝 Từ vựng | Thêm/sửa/xóa, tìm kiếm, lọc danh mục & bài học |
| 📚 Ngữ pháp | Thêm/sửa/xóa cấu trúc kèm công thức, giải thích |
| 🎯 Luyện tập | Flashcard, trắc nghiệm, viết lại |
| 📂 Danh mục | Quản lý danh mục & bài học |

---

## 📂 Cấu trúc

```
learn-english/
├── index.html
├── css/style.css
├── js/
│   ├── config.js       # Cấu hình Sheet ID + URL
│   ├── api.js          # Kết nối Sheet/LocalStorage
│   ├── app.js          # Khởi tạo
│   ├── ui.js           # Render + CRUD
│   └── practice.js     # Flashcard, quiz, writing
├── CODE.gs             # Apps Script backend
└── README.md
```
