# 🚀 Hướng Dẫn Tích Hợp & Triển Khai Hệ Thống Dành Cho Lập Trình Viên Mới (Onboarding Guide)

Tài liệu này cung cấp hướng dẫn chi tiết từng bước giúp các kỹ sư mới gia nhập dự án có thể dễ dàng thiết lập môi trường, biên dịch mã nguồn và vận hành toàn bộ hệ thống Monorepo E-Commerce Microservices 2026 ở máy cá nhân (Local Dev) cũng như hiểu rõ các quy định nghiêm ngặt khi phát triển.

---

## 🏛️ 1. Yêu Cầu Môi Trường Cài Đặt (Prerequisites)

Trước khi bắt đầu, lập trình viên cần cài đặt các công cụ sau trên máy cá nhân:

1. **Java Development Kit (JDK 21)**: Khuyến nghị dùng bản phân phối **Eclipse Temurin JDK 21 (LTS)**.
2. **Node.js (v20.x LTS)** và **pnpm (v9.x)**: pnpm là trình quản lý package bắt buộc cho Frontend. Cài đặt nhanh qua lệnh:
   ```bash
   npm install -g pnpm
   ```
3. **Docker Desktop**: Cần thiết để chạy các container hạ tầng (Postgres, Redis, Kafka).
4. **IDE khuyến nghị**:
   * **IntelliJ IDEA** (Cho Backend Java): Hãy cài đặt thêm plugin *Lombok* và *MapStruct Support*.
   * **VS Code** (Cho Frontend React): Hãy cài đặt các extension *Prettier*, *ESLint*, *Tailwind CSS IntelliSense*.

---

## 🛠️ 2. Quy Trình Khởi Chạy Hệ Thống Cục Bộ (Local Dev Step-by-Step)

Toàn bộ dự án đã được quy hoạch thành cấu trúc Monorepo chuẩn doanh nghiệp. Hãy khởi chạy theo đúng thứ tự phụ thuộc dưới đây để tránh lỗi kết nối:

```
[ BƯỚC A: HẠ TẦNG (Infra) ] ──► [ BƯỚC B: CONFIG SERVER ] ──► [ BƯỚC C: CORE SERVICES ] ──► [ BƯỚC D: FRONTEND ]
```

### Bước A: Khởi chạy Hạ tầng Nền tảng (Postgres, Redis, Kafka)
1. Mở Docker Desktop.
2. Di chuyển vào thư mục `/infra/docker/` và chạy lệnh khởi động:
   ```bash
   cd infra/docker
   # Khởi chạy Postgres, Redis, Kafka, Zookeeper, Eureka Discovery
   docker compose up -d
   ```
3. Kiểm tra xem các database `user_db`, `product_db`, `order_db`, `payment_db` đã được tự động tạo thành công trong Postgres thông qua script khởi tạo chưa.

---

### Bước B: Khởi chạy Spring Cloud Config Server
Config Server bắt buộc phải được chạy trước các microservices nghiệp vụ để cung cấp cấu hình.
1. Di chuyển vào thư mục `/apps/backend/`.
2. Chạy ứng dụng `:config-server`:
   ```bash
   cd apps/backend
   # Khởi chạy config server trên cổng 8888
   ./gradlew :config-server:bootRun
   ```
3. Kiểm tra xem server đã hoạt động chưa bằng cách truy cập: `http://localhost:8888/product-service/dev` trên trình duyệt. (Nếu hiển thị cấu hình JSON thành công là đạt yêu cầu).

---

### Bước C: Khởi chạy các Core Microservices (Java Spring Boot)
Sau khi Config Server và Eureka Discovery đã sẵn sàng, bạn có thể khởi chạy các microservices nghiệp vụ.
1. Khởi chạy từng dịch vụ từ IntelliJ IDEA hoặc thông qua Gradle:
   ```bash
   # Ví dụ khởi chạy Product Service
   ./gradlew :product-service:bootRun
   ```
2. **Thứ tự khởi chạy khuyến nghị**:
   1. `discovery-server` (Cổng 8761 - Discovery Registry)
   2. `api-gateway` (Cổng 8080 - Cổng bảo mật chặn JWT)
   3. Các service nghiệp vụ khác (`user-service`, `product-service`, `order-service`, `payment-service`, `cart-service`, `notification-service`).
3. Truy cập Dashboard Eureka: `http://localhost:8761` để xác minh tất cả các service đã đăng ký tên thành công (UP).

---

### Bước D: Khởi chạy Frontend (React SPA)
1. Di chuyển vào thư mục gốc của dự án hoặc `/apps/frontend/`.
2. Tạo tệp cấu hình môi trường `.env` tại `/apps/frontend/.env` dựa trên tệp mẫu `.env.example`.
3. Cài đặt các thư viện và khởi chạy dev server:
   ```bash
   pnpm install
   pnpm run dev
   ```
4. Truy cập giao diện ứng dụng tại: `http://localhost:5173`. 
   *(Lưu ý: Mặc định Frontend hỗ trợ cơ chế Dual-Mode. Nếu bạn tắt API Gateway, Frontend sẽ tự động fallback sang chế độ **Mock Data** cục bộ trong `localStorage` để bạn test giao diện).*

---

## 📏 3. Các Quy Định Nghiêm Ngặt Khi Phát Triển Code

Để duy trì cấu trúc dự án luôn sạch đẹp, mọi lập trình viên trong team phải tuân thủ nghiêm ngặt các quy định sau:

### Quy định 1: Tuyệt đối không Commit thông tin nhạy cảm (Secrets)
* Không bao giờ được viết trực tiếp mật khẩu Database, API key, JWT Secret vào code.
* Mọi mật khẩu cục bộ của máy dev phải cấu hình qua file `.env` (file này đã được loại trừ trong `.gitignore`).
* Mọi cấu hình thực tế phải được mã hóa bằng **Jasypt** trong thư mục `/config-repo/`.

### Quy định 2: Tuân thủ quy tắc FSD (Feature-Sliced Design) cho Frontend
* Toàn bộ mã nguồn Frontend viết bằng TypeScript.
* Không được viết đường dẫn tương đối dài (như `../../../../components/Button`). Bắt buộc sử dụng Path Aliases đã cấu hình trong `tsconfig.json` (ví dụ: `@components/Button`).

### Quy định 3: Quy định Database & Migration (Flyway)
* Không được bật cờ `ddl-auto: update` trên database. Mọi thay đổi cấu trúc bảng (schema) phải được thực hiện thông qua tệp migration của Flyway.
* Các tệp migration phải được đặt tại `src/main/resources/db/migration/` và tuân thủ định dạng: `V<Phiên_bản>__<Tên_mô_tả>.sql` (Ví dụ: `V1__init_db_schema.sql` - lưu ý có **2 dấu gạch dưới**).

### Quy định 4: Quy trình Git Flow & Pull Request (PR)
* Nhánh `main` là "Thánh địa" Production. Lập trình viên **tuyệt đối không được push code thẳng lên main**.
* Mọi hoạt động code hàng ngày, fix bug, refactor phải được đẩy lên nhánh **`develop`** hoặc nhánh tính năng (`feature/*`).
* Chỉ thực hiện merge vào `main` thông qua Pull Request được phê duyệt bởi Nhóm trưởng (Tech Lead) và vượt qua 100% các bài test của hệ thống CI/CD tự động.
* Hãy xem và đối chiếu kỹ [pre-merge-checklist-2026.md](file:///d:/ecommerce-fullstack/ecommerce-microservices-workspace/docs/pre-merge-checklist-2026.md) trước khi tạo PR.
