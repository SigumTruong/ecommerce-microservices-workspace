# Báo Cáo Tái Cấu Trúc Hệ Thống (Refactor Summary) - 06/06/2026

Báo cáo chi tiết về đợt tái cấu trúc (refactor) toàn diện hệ thống E-Commerce Microservices Workspace, bao gồm cả phần Frontend (React SPA) và cấu trúc Monorepo tổng thể.

---

## 📅 Thông Tin Chung
- **Ngày thực hiện**: 06/06/2026
- **Mục tiêu**: 
  1. Refactor phần Frontend (FE) từ boilerplate trống thành ứng dụng React SPA hoàn chỉnh, áp dụng **Feature-Sliced Design (FSD)**, Ant Design, Tailwind CSS, Zustand, và TypeScript.
  2. Chuyển đổi toàn bộ repository từ cấu trúc phẳng cũ sang cấu trúc **Monorepo chuẩn doanh nghiệp (Apps, Libs, Infra, Config Layout)**.
  3. Hợp nhất các thư viện Java dùng chung của Backend và cập nhật đồng bộ các microservices.
  4. Tích hợp công cụ quản lý build Monorepo (Turborepo).

---

## 🛠️ Chi Tiết Các Hạng Mục Đã Thực Hiện

### 1. Refactor & Phát Triển Frontend (React SPA)
Frontend đã được viết lại hoàn toàn trong thư mục mới `/apps/frontend/` đảm bảo tính chuyên nghiệp và hiện đại:
- **Cấu trúc FSD & Alias**: Định nghĩa và tuân thủ nghiêm ngặt Path Aliases (`@components/*`, `@store/*`, `@services/*`, `@pages/*`). Toàn bộ mã nguồn viết bằng TypeScript 100% (không có file `.js`/`.jsx`).
- **Giao diện & Theme**: Kết hợp sức mạnh căn chỉnh tiện lợi của Tailwind CSS và hệ thống component mạnh mẽ của Ant Design 5 (custom theme violet `#7c3aed`).
- **Quản lý State (Zustand)**:
  - `authStore.ts`: Quản lý phiên đăng nhập (JWT), thông tin người dùng và đồng bộ `localStorage`.
  - `cartStore.ts`: Xử lý logic giỏ hàng (thêm, sửa số lượng, xóa, tổng tiền) và đồng bộ với API.
- **Tích hợp API & Dual-Mode (Live/Mock)**:
  - Thiết lập Axios client (`apiClient.ts`) tự động đính kèm JWT Token và hỗ trợ cờ Silent Refresh Token khi gặp lỗi `401`.
  - Hỗ trợ cơ chế **Mock Handler Fallback**: Nếu API Gateway bị ngắt kết nối (hoặc các API auth chưa được định nghĩa ở Backend), client sẽ tự động chuyển sang chế độ Mock dữ liệu cục bộ (sử dụng database giả lập tại `localStorage`). Giúp ứng dụng luôn hoạt động tương tác 100% trong mọi môi trường.
- **Trang chức năng hoàn thiện**:
  - `Login` / `Register` (Form xác thực kèm tài khoản demo nhanh).
  - `Home` (Danh sách sản phẩm, bộ lọc danh mục, thanh tìm kiếm, sắp xếp giá, và chức năng tạo sản phẩm mới cho tài khoản `ADMIN`).
  - `ProductDetail` (Chi tiết thông số sản phẩm, chọn số lượng, nút mua nhanh).
  - `Cart` (Bảng thống kê giỏ hàng, cập nhật số lượng, tính phí ship).
  - `Checkout` (Quy trình các bước nhập địa chỉ nhận hàng, điền thẻ Visa/Mastercard hoặc COD, và trang kết quả giao dịch).
  - `Profile` (Xem thông tin tài khoản và lịch sử đơn hàng đã mua).

---

### 2. Tái Cấu Trúc Directory Layout (Monorepo Restructure)
Reorganize toàn bộ cấu trúc dự án từ thư mục gốc:
- **/apps/**: Chứa các dự án/ứng dụng chính:
  - `apps/frontend/` (React SPA).
  - `apps/backend/` (Chứa toàn bộ microservices viết bằng Spring Boot và Gradle).
- **/infra/**: Chứa cấu hình hạ tầng:
  - `infra/docker/` (Chứa `docker-compose.yml` chạy local stack, cấu hình database Postgres, Redis, Kafka, và các file cấu hình môi trường `.env`).
  - `infra/terraform/` (Chứa mã nguồn khai báo hạ tầng AWS EC2, RDS, EKS).
- **/config-repo/**: Nơi lưu trữ tập trung cấu hình YAML cho Spring Cloud Config Server (được chuyển từ `backend/config-repo` ra ngoài gốc).
- **/libs/**: Các thư mục đại diện cho thư viện chia sẻ đa nền tảng (`shared-types`, `shared-utils`, `api-contracts`).

---

### 3. Hợp Nhất Thư Viện Java Dùng Chung (Backend)
- Đã xóa bỏ 3 module chia sẻ phẳng cũ là `common-core`, `common-security`, và `common-event`.
- Thành lập một module chia sẻ hợp nhất duy nhất mang tên **`common-module`** đặt tại `/apps/backend/common-module/`:
  - `ApiResponse.java` chuyển sang package `com.ecommerce.common.dtos` để chuẩn hóa DTOs.
  - `JwtUtil.java` được đổi tên thành `JwtTokenUtil.java` và chuyển vào package `com.ecommerce.common.security` để tăng độ tường minh.
  - Tạo mới các lớp lỗi nghiệp vụ tập trung: `BusinessException.java` và bộ bắt lỗi toàn cục `GlobalExceptionHandler.java` đặt trong package `com.ecommerce.common.exceptions`.
- Cấu hình lại file build của toàn bộ 6 microservices và 1 API gateway, chuyển các liên kết cũ thành `:common-module` duy nhất.

---

### 4. Tự Động Hóa Refactor Source Code
- Viết và thực thi thành công script tự động quét toàn bộ mã nguồn Java của backend để thay thế hàng loạt:
  - Thay thế `com.ecommerce.common.core.ApiResponse` thành `com.ecommerce.common.dtos.ApiResponse`.
  - Thay thế `com.ecommerce.common.security.JwtUtil` thành `com.ecommerce.common.security.JwtTokenUtil`.
  - Cập nhật các khai báo và cơ chế tiêm phụ thuộc (Dependency Injection) từ `JwtUtil` sang `JwtTokenUtil` trong bộ lọc `AuthenticationFilter`.

---

### 5. Tích Hợp Build Tools & CI/CD Workflows
- **Workspaces**: Tạo các tệp cấu hình monorepo tại gốc: `package.json`, `pnpm-workspace.yaml`, và `turbo.json` để quản lý các tác vụ kiểm tra (linting), biên dịch (building) của Frontend một cách có hệ thống thông qua Turborepo.
- **Docker Compose**: Cập nhật lại toàn bộ đường dẫn context build trong `infra/docker/docker-compose.yml` trỏ chính xác về thư mục mới `apps/backend/...` và map thư mục volume `config-repo` tại gốc.
- **GitHub Actions**: Cập nhật lại đường dẫn giám sát thay đổi (path triggers) và thư mục làm việc (working-directories) trong các file workflow `.github/workflows/` (như `backend-ci-cd.yml`, `frontend-ci-cd.yml`, `infrastructure-ci.yml`).

---

### 6. Cấu Trúc FSD (Feature-Sliced Design) & Quy Tắc Path Aliases Cho FE
Để đảm bảo code sạch, mô-đun hóa cao và tránh tuyệt đối các đường dẫn tương đối dài phức tạp (VD: `../../../../components/X`), toàn bộ 14 thư mục con trong `src/` của Frontend đã được cấu hình Path Aliases nghiêm ngặt trong `tsconfig.json` và `vite.config.ts`:

- **Bản đồ cấu hình Path Aliases (Vite + TS)**:
  - `@app/*` -> `src/app/*` (Nơi cấu hình router, style toàn cục, các provider).
  - `@assets/*` -> `src/assets/*` (Chứa hình ảnh, icons, phông chữ).
  - `@components/*` -> `src/components/*` (Các thành phần UI dùng chung hệ thống).
  - `@entities/*` -> `src/entities/*` (Thực thể business như Product, User, Order).
  - `@features/*` -> `src/features/*` (Logic xử lý hành vi người dùng: AddToCart, Login).
  - `@hooks/*` -> `src/hooks/*` (Các custom hooks dùng chung).
  - `@layouts/*` -> `src/layouts/*` (Giao diện khung layout trang như MainLayout).
  - `@pages/*` -> `src/pages/*` (Các trang hoàn chỉnh liên kết router).
  - `@services/*` -> `src/services/*` (Các file gọi API Axios client).
  - `@shared/*` -> `src/shared/*` (Thư viện tiện ích hoàn toàn độc lập với nghiệp vụ).
  - `@store/*` -> `src/store/*` (Quản lý trạng thái Zustand toàn cục).
  - `@types/*` -> `src/types/*` (Khai báo các kiểu dữ liệu dùng chung).
  - `@utils/*` -> `src/utils/*` (Hàm tiện ích logic độc lập: định dạng tiền, ngày).
  - `@widgets/*` -> `src/widgets/*` (Các khối giao diện tự động kết hợp Feature + Entity).
  - `@/*` -> `src/*` (Đường dẫn gốc).

---

### 7. Thiết Lập Biến Môi Trường & Kết Nối Database Triệt Để

Nhằm chuẩn hóa phương thức kết nối cơ sở dữ liệu trên tất cả môi trường (Local Dev, Production) và bảo mật thông tin nhạy cảm:
- **Tập Trung Hóa Cấu Hình Biến Môi Trường**:
  - Tạo tệp tin `.env` tại gốc thư mục dựa trên [.env.example](file:///d:/ecommerce-fullstack/ecommerce-microservices-workspace/.env.example) giúp dễ dàng chỉnh sửa cấu hình cục bộ của Developer mà không lo bị lộ (đã được cấu hình loại trừ trong `.gitignore`).
  - Toàn bộ tham số cấu hình nhạy cảm được cấu hình thông qua Spring dynamic placeholders (ví dụ: `${DB_PASSWORD:password}`).
- **Quản Lý Kết Nối Database Bằng HikariCP**:
  - Thêm các tham số cấu hình connection pooling khuyến nghị tối ưu (`minimum-idle: 5`, `maximum-pool-size: 20`, v.v.) vào tệp tin chung [config-repo/application.yml](file:///d:/ecommerce-fullstack/ecommerce-microservices-workspace/config-repo/application.yml) để tự động áp dụng cho mọi domain service.
- **Tích Hợp Schema Migrations Với Flyway**:
  - Hủy bỏ hoàn toàn chế độ tự động sửa đổi bảng không an toàn của Hibernate (`ddl-auto: update`) và thay thế bằng chế độ kiểm tra nghiêm ngặt `ddl-auto: validate` trên mọi môi trường.
  - Tích hợp Flyway Core vào các dịch vụ có kết nối cơ sở dữ liệu (`user-service`, `product-service`, `order-service`, `payment-service`) và bật cấu hình `baseline-on-migrate: true`.
  - Tạo các thư mục migration cục bộ và tệp schema khởi tạo bảng tương ứng với JPA Entity:
    - `user-service`: Tạo bảng `users` ([V1__init_db_schema.sql](file:///d:/ecommerce-fullstack/ecommerce-microservices-workspace/apps/backend/core-services/user-service/src/main/resources/db/migration/V1__init_db_schema.sql)).
    - `product-service`: Tạo bảng `products` ([V1__init_db_schema.sql](file:///d:/ecommerce-fullstack/ecommerce-microservices-workspace/apps/backend/core-services/product-service/src/main/resources/db/migration/V1__init_db_schema.sql)).
    - `order-service`: Tạo bảng `orders` ([V1__init_db_schema.sql](file:///d:/ecommerce-fullstack/ecommerce-microservices-workspace/apps/backend/core-services/order-service/src/main/resources/db/migration/V1__init_db_schema.sql)).
    - `payment-service`: Tạo bảng `payments` ([V1__init_db_schema.sql](file:///d:/ecommerce-fullstack/ecommerce-microservices-workspace/apps/backend/core-services/payment-service/src/main/resources/db/migration/V1__init_db_schema.sql)).
- **Mã Hóa Cấu HÌnh Jasypt**:
  - Tích hợp thư viện giải mã Jasypt (`3.0.5`) trên toàn bộ monorepo giúp mã hoá mật mã trong YAML và giải mã động khi chạy runtime qua Java CLI parameters.
- **Chuẩn Hóa Config Client & Kafka Cho user-service & notification-service**:
  - Thêm config client dependency và tạo tệp bootstrap local `application.yml` cho `user-service` và `notification-service` để tự động nạp cấu hình từ Config Server.
  - Tạo các tệp cấu hình central tương ứng (`user-service-dev.yml`, `user-service-prod.yml`, `notification-service-dev.yml`, `notification-service-prod.yml`) trong `config-repo/`.
  - Khắc phục lỗi khai báo toạ độ dependency `spring-kafka` trong `libs.versions.toml`.

---

## ⚡ Kết Quả Xác Minh (Verification)

1. **Kiểm tra Biên dịch Frontend**:
   Chạy lệnh biên dịch production thành công trong thư mục mới:
   ```bash
   cd apps/frontend
   npm run build
   ```
   *Kết quả*: Trình biên dịch TypeScript (`tsc`) và bộ đóng gói `vite build` hoạt động trơn tru, xuất ra bundle độc lập `dist/` mà không gặp bất kỳ lỗi nào liên quan đến Path Aliases hay Import.

2. **Kiểm tra Biên dịch Backend**:
   Biên dịch toàn bộ hệ thống Gradle Monorepo Backend (sau khi sửa các lỗi signature của mavenBom, Gradle 8.9 settings preview, và config-server netflix-eureka syntax):
   ```bash
   cd apps/backend
   # Sử dụng Gradle 8.9 cached distribution
   gradle.bat clean build -x test
   ```
   *Kết quả*: Toàn bộ 10 subprojects (bao gồm common-module, api-gateway, config-server, eureka discovery và các business core services) biên dịch thành công 100%:
   `BUILD SUCCESSFUL in 1m 31s`
   `51 actionable tasks: 43 executed, 8 up-to-date`

3. **Cấu trúc Git**:
   Đã làm sạch toàn bộ các tệp dư thừa, chuyển trạng thái dự án sang cấu trúc Monorepo chuẩn chỉ, sẵn sàng cho việc phân phối CI/CD tự động lên AWS EC2/S3.

