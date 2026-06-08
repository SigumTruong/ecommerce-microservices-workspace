# 🏛️ Sơ Đồ Kiến Trúc & Luồng Nghiệp Vụ Hệ Thống Microservices 2026

Tài liệu này giải thích chi tiết về cấu trúc thư mục Monorepo, cách hoạt động của từng phân lớp, kiến trúc tổng thể của hệ thống E-Commerce Microservices và mô tả luồng chạy (Data Flows) của 5 nghiệp vụ cốt lõi đã được xây dựng.

---

## 📂 1. Giải Thích Chi Tiết Cấu Trúc Thư Mục Monorepo (Directory Layout)

Hệ thống được quy hoạch theo mô hình **Monorepo chuẩn doanh nghiệp 2026**, gom toàn bộ Frontend, Backend, Infrastructure và Configurations vào chung một Repository để dễ dàng quản lý phiên bản và đồng bộ hóa CI/CD.

```
ecommerce-microservices-workspace/ (Thư mục gốc)
├── apps/                        -> Chứa các ứng dụng chính
│   ├── frontend/                -> Ứng dụng client web (React SPA)
│   └── backend/                 -> Cụm monorepo microservices (Java Spring Boot)
├── infra/                       -> Cấu hình hạ tầng triển khai
│   ├── docker/                  -> Kịch bản chạy Docker Local & Production
│   ├── k8s/                     -> Tệp khai báo Kubernetes (Manifests)
│   └── terraform/               -> Mã nguồn khai báo tài nguyên Cloud AWS (IaC)
├── config-repo/                 -> Kho lưu trữ cấu hình tập trung của Config Server
├── libs/                        -> Các thư viện chia sẻ Javascript/NodeJS dùng chung
└── package.json & turbo.json    -> Cấu hình quản lý build Monorepo Frontend
```

---

### 🏛️ Phân Lớp A: Thư mục `/apps/` (Ứng Dụng Chính)

#### 1. Ứng dụng Frontend (`/apps/frontend/`)
* **Cách hoạt động**: Là ứng dụng Single Page Application (SPA) viết bằng React, TypeScript, Tailwind CSS, và Ant Design.
* **Quy chuẩn cấu trúc**: Tuân thủ nghiêm ngặt mô hình **FSD (Feature-Sliced Design)** chia mã nguồn thành 6 Layers (App, Pages, Widgets, Features, Entities, Shared) nhằm tăng tính mô-đun hóa, triệt tiêu sự phụ thuộc chéo.
* **Path Aliases**: Sử dụng cấu hình alias `@components/*`, `@store/*`... để thay thế cho các đường dẫn tương đối phức tạp.
* **Cơ chế build**: Quản lý bằng `pnpm` workspaces tại thư mục gốc, biên dịch siêu tốc nhờ Vite và Turborepo cache (`turbo.json`).

#### 2. Cụm Backend (`/apps/backend/`)
* **Cách hoạt động**: Là một **Gradle Monorepo (Multi-project Build)** chứa toàn bộ các microservices chạy Java 21 và Spring Boot 3.2.5.
* **Quy chuẩn cấu trúc**:
  * Các dịch vụ hạ tầng nền tảng: `discovery-server`, `api-gateway`, `config-server`.
  * Các dịch vụ nghiệp vụ cốt lõi: `user-service`, `product-service`, `order-service`, `cart-service`, `payment-service`, `notification-service`.
  * **Thư viện dùng chung hợp nhất (`common-module/`)**: Chứa các lớp dùng chung về bảo mật JWT (`JwtTokenUtil`), DTO phản hồi chung (`ApiResponse`), và cơ chế bắt lỗi toàn cục (`GlobalExceptionHandler`). Tất cả các service con đều trỏ dependency về module này.

---

### 🏛️ Phân Lớp B: Thư mục `/infra/` (Cấu Hình Hạ Tầng)
Chứa toàn bộ mã nguồn phục vụ việc thiết lập môi trường chạy container và triển khai đám mây:
* **`/infra/docker/`**:
  * `docker-compose.yml`: Kịch bản dựng toàn bộ stack local phục vụ lập trình (Dev).
  * `docker-compose.prod.yml`: Kịch bản cấu hình chạy production trên AWS EC2.
  * `init-scripts/init-databases.sql`: Script tự động khởi tạo 4 database độc lập trong PostgreSQL.
  * `data/`: Thư mục lưu dữ liệu database vật lý cục bộ (đã bị block trong `.gitignore`).
* **`/infra/terraform/`**: Mã nguồn khai báo hạ tầng tự động (IaC - Infrastructure as Code) trên AWS bao gồm mạng VPC, cơ sở dữ liệu RDS PostgreSQL và cụm máy chủ Kubernetes (AWS EKS).

---

### 🏛️ Phân Lớp C: Thư mục `/config-repo/` (Cấu Hình Tập Trung)
* **Cách hoạt động**: Là trái tim cấu hình của toàn bộ dự án Backend. 
* Khi chạy ở local, container `config-server` được volume mount trực tiếp vào thư mục `/config-repo/` này ở host để đọc các file cấu hình.
* Khi bất kỳ microservice nào khởi chạy, nó sẽ kết nối tới `config-server` ở cổng `8888`, Config Server đọc file tương ứng trong `config-repo` (ví dụ `product-service-dev.yml` và `application.yml` dùng chung), gộp chúng lại và trả về cấu hình đầy đủ cho microservice đó nạp vào RAM.

---

## 🏛️ 2. Mô Hình Kiến Trúc Tổng Thể (System Architecture)

Hệ thống hoạt động dựa trên mô hình **Stateless Gateway Security** kết hợp với **Event-Driven Architecture (EDA)** thông qua Apache Kafka:

```mermaid
flowchart TD
    Client([Trình duyệt Client]) -->|1. Request HTTP| Gateway[API Gateway :8080]
    
    subgraph SecurityZone [Vùng Bảo Mật Gateway]
        Gateway -->|2. Validate JWT| JwtFilter[Authentication Filter]
    end

    subgraph DiscoveryZone [Hạ Tầng Tìm Kiếm Dịch Vụ]
        Eureka[(Eureka Server :8761)] <--> Gateway
        Eureka <--> CoreServices
    end

    subgraph CoreServices [Lớp Dịch Vụ Nghiệp Vụ - Chạy Không Root]
        UserServ[User Service]
        ProdServ[Product Service]
        OrdServ[Order Service]
        CartServ[Cart Service]
        PayServ[Payment Service]
        NotifServ[Notification Service]
    end

    subgraph StorageLayer [Lớp Lưu Trữ Dữ Liệu Cô Lập]
        Postgres[(PostgreSQL)]
        UserDB[(user_db)] <--> UserServ
        ProdDB[(product_db)] <--> ProdServ
        OrdDB[(order_db)] <--> OrdServ
        PayDB[(payment_db)] <--> PayServ
        Redis[(Redis Cache)] <--> CartServ
    end

    subgraph EventLayer [Trục Thông Tin Hướng Sự Kiện]
        Kafka[(Apache Kafka :9092)]
        OrdServ -->|Publish Event| Kafka
        Kafka -->|Subscribe Event| NotifServ
    end

    JwtFilter -->|3. Inject X-User-Id / Role Headers| CoreServices
```

---

## 🔄 2. Luồng Xử Lý 5 Nghiệp Vụ Cốt Lõi

### Luồng 1: Xác thực & Phân quyền Stateless (Authentication & Header Propagation)
Để đảm bảo hiệu năng cao, hệ thống không lưu session trong memory mà sử dụng mô hình Stateless JWT Token:

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Gateway as API Gateway
    participant User as User Service
    participant Common as Common Security

    Client->>Gateway: POST /api/users/login (Truyền Username/Password)
    Gateway->>User: Route trực tiếp tới /users/login
    User->>User: Kiểm tra mật khẩu mã hóa trong DB (user_db)
    User->>Common: Tạo JWT Token chứa Claims (Id, Role)
    Common-->>User: Trả về chuỗi JWT Token
    User-->>Client: Trả về Token cho Client
    
    Note over Client, Gateway: Các request tiếp theo (Ví dụ: Xem Giỏ Hàng)
    Client->>Gateway: GET /api/carts (Đính kèm Header: Authorization: Bearer <Token>)
    Gateway->>Gateway: Chạy AuthenticationFilter
    Gateway->>Common: Giải mã, kiểm tra chữ ký và tính hợp lệ của Token
    Common-->>Gateway: Trả về UserID và UserRole
    Gateway->>Gateway: Inject Header: X-User-Id và X-User-Role
    Gateway->>Cart: Forward request kèm Header X-User-*
    Cart->>Cart: Đọc Header X-User-Id để xử lý logic không cần gọi lại DB
```

---

### Luồng 2: Nghiệp vụ Sản phẩm (Product Service)
Quản lý danh mục hàng hóa, cho phép tìm kiếm công khai và bảo vệ API tạo mới sản phẩm:

```mermaid
sequenceDiagram
    autonumber
    actor Client as User / Admin
    participant Gateway as API Gateway
    participant Prod as Product Service
    participant DB as product_db (Flyway)

    Note over Client, Prod: 1. Xem danh sách sản phẩm (Công khai)
    Client->>Gateway: GET /api/products (Xem danh sách)
    Gateway->>Prod: Forward tới /products
    Prod->>DB: Query bảng products (đã được tạo bởi V1__init_db_schema.sql)
    DB-->>Prod: Trả về danh sách Entity
    Prod-->>Client: Trả về Product DTOs
    
    Note over Client, Prod: 2. Tạo sản phẩm mới (Chỉ dành cho ADMIN)
    Client->>Gateway: POST /api/products (Kèm JSON & Token)
    Gateway->>Gateway: Xác thực Token, kiểm tra X-User-Role
    alt X-User-Role không phải ADMIN
        Gateway-->>Client: Trả về 403 Forbidden
    else X-User-Role là ADMIN
        Gateway->>Prod: Forward request kèm X-User-Role=ADMIN
        Prod->>DB: INSERT INTO products
        DB-->>Prod: Thành công
        Prod-->>Client: Trả về 201 Created
    end
```

---

### Luồng 3: Nghiệp vụ Giỏ hàng (Cart Service - Tối ưu hóa với Redis)
Giỏ hàng yêu cầu tốc độ đọc ghi cực nhanh khi khách hàng thêm/sửa sản phẩm liên tục, do đó được lưu trữ trực tiếp trên **Redis Cache** dưới dạng Key-Value:

* **Định dạng Key lưu trữ**: `cart:{userId}`
* **Định dạng Value**: Chuỗi JSON đại diện cho đối tượng `Cart` (chứa danh sách các `CartItem` bao gồm `productId`, `quantity`, `price`).

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Gateway as API Gateway
    participant Cart as Cart Service
    participant Redis as Redis Cache

    Client->>Gateway: POST /api/carts/add (ProductId, Quantity)
    Gateway->>Gateway: Xác thực, Inject Header: X-User-Id=123
    Gateway->>Cart: Forward tới /carts/add kèm Header X-User-Id
    Cart->>Redis: Đọc dữ liệu từ Key "cart:123"
    alt Key chưa tồn tại (Giỏ hàng trống)
        Cart->>Cart: Khởi tạo đối tượng Cart mới
    else Key đã tồn tại
        Cart->>Cart: Cộng dồn số lượng sản phẩm mới vào danh sách
    end
    Cart->>Redis: Lưu lại đối tượng Cart đã cập nhật vào Key "cart:123"
    Redis-->>Cart: Thành công
    Cart-->>Client: Trả về thông tin chi tiết giỏ hàng mới nhất
```

---

### Luồng 4: Đơn hàng & Thanh toán (Order & Payment - Giao tiếp Hướng sự kiện qua Kafka)
Khi khách hàng tiến hành thanh toán giỏ hàng, hệ thống thực hiện luồng xử lý không đồng bộ (Asynchronous Event-Driven) để đảm bảo tính kháng sập và chịu tải cao:

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Gateway as API Gateway
    participant Order as Order Service
    participant Kafka as Kafka Event Bus
    participant Pay as Payment Service
    participant Notif as Notification Service

    Client->>Gateway: POST /api/orders/checkout (Truyền thông tin thanh toán)
    Gateway->>Order: Forward tới /orders/checkout kèm X-User-Id
    Order->>Order: Lưu đơn hàng vào order_db với trạng thái "PENDING_PAYMENT"
    Order->>Kafka: Publish Event "order-placed" (Chứa OrderID, Amount, UserID)
    Order-->>Client: Trả về 202 Accepted (Đơn hàng đang được xử lý)

    Note over Kafka, Pay: Xử lý không đồng bộ phía Backend (Event-Driven)
    Kafka-->>Pay: Consume Event "order-placed"
    Pay->>Pay: Gọi cổng thanh toán (Visa/Mastercard) & Lưu thanh toán vào payment_db
    alt Thanh toán Thành công
        Pay->>Kafka: Publish Event "payment-success" (Chứa OrderID)
    else Thanh toán Thất bại
        Pay->>Kafka: Publish Event "payment-failed" (Chứa OrderID)
    end

    Kafka-->>Order: Consume Event "payment-success"
    Order->>Order: Cập nhật trạng thái đơn hàng thành "COMPLETED" trong order_db

    Kafka-->>Notif: Consume Event "payment-success"
    Notif->>Notif: Gửi Email/SMS thông báo chúc mừng tới khách hàng thành công
```
