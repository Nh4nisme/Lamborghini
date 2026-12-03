# Lamborghini Web Application

Hướng dẫn nhanh để clone và chạy dự án **Lamborghini** (Backend: Spring Boot 4 / Java 21 + Frontend: React / Vite / TypeScript).

---

## 1. Yêu cầu môi trường

Đảm bảo máy của bạn đã cài đặt các công cụ sau:

- **Git**
- **JDK 21** (kiểm tra bằng `java -version`)
- **Node.js** (khuyến nghị bản LTS >= 20)
- **pnpm** (cài đặt nếu chưa có: `npm install -g pnpm`)

> **Lưu ý:** Backend sử dụng Maven Wrapper (`mvnw` / `mvnw.cmd`) có sẵn trong thư mục `backend/`, không cần cài Maven thủ công.

---

## 2. Clone dự án

```bash
git clone <url-repository>
cd Lamborghini
```

---

## 3. Cấu hình biến môi trường (`.env`)

Dự án yêu cầu 2 file `.env` riêng cho Backend và Frontend (**liên hệ thành viên trong nhóm để nhận 2 file `.env` đã cấu hình sẵn**):

1. Đặt file `.env` của Backend vào `backend/.env`
2. Đặt file `.env` của Frontend vào `frontend/.env`

<details>
<summary>Tham khảo cấu trúc biến môi trường (nếu tự cấu hình từ .env.example)</summary>

- **Backend** (`backend/.env.example` -> `backend/.env`):
  - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`: Thông tin kết nối MariaDB (hỗ trợ Vector Store)
  - `MAIL_USERNAME`, `MAIL_PASSWORD`: Tài khoản Gmail SMTP gửi email xác thực
  - `JWT_SECRET`: Khóa ký JWT
  - `GOOGLE_CLIENT_ID`: Google OAuth Client ID
  - `GEMINI_API_KEY`: API key cho tính năng AI Assistant (Google Gemini)
- **Frontend** (`frontend/.env.example` -> `frontend/.env`):
  - `VITE_GOOGLE_CLIENT_ID`: Google OAuth Client ID

</details>

---

## 4. Chạy Backend (Spring Boot)

Mở terminal tại thư mục gốc và di chuyển vào `backend`:

```bash
cd backend
```

**Trên Windows (PowerShell / CMD):**

```powershell
.\mvnw.cmd spring-boot:run
```

**Trên macOS / Linux:**

```bash
./mvnw spring-boot:run
```

Backend mặc định chạy tại: `http://localhost:8080`

---

## 5. Chạy Frontend (React + Vite)

Mở một terminal mới tại thư mục gốc và di chuyển vào `frontend`:

```bash
cd frontend
pnpm install
pnpm dev
```

Frontend mặc định chạy tại: `http://localhost:5173` (đã cấu hình proxy `/api` và `/images` trỏ về `http://localhost:8080`).

---

## 6. Kiểm tra các lệnh hữu ích khác

- **Build Frontend (kiểm tra TypeScript & bundle):**
  ```bash
  cd frontend
  pnpm build
  ```
- **Chạy test Backend:**
  ```bash
  cd backend
  .\mvnw.cmd test   # hoặc ./mvnw test trên macOS/Linux
  ```
