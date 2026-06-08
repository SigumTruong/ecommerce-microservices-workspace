# Đề Xuất Cấu Trúc Biến Môi Trường & Kết Nối Database Triệt Để

Tài liệu này đề xuất phương án thiết lập, chuẩn hóa biến môi trường và cấu trúc kết nối cơ sở dữ liệu (Database Connection) cho dự án Enterprise E-Commerce Microservices, nhằm đảm bảo tính bảo mật, dễ mở rộng và đồng bộ trên các môi trường (Dev, Staging, Prod).

---

## 📂 Sơ Đồ Tổng Quan Luồng Cấu Hình

```mermaid
graph TD
    SystemEnv[Hệ điều hành / OS Environment] -->|Ghi đè/Injected| DockerCompose[infra/docker/docker-compose.yml]
    DockerCompose -->|Truyền biến môi trường| SpringConfigServer[config-server]
    SpringConfigServer -->|Đọc file YAML tập trung| ConfigRepo[config-repo/]
    ConfigRepo -->|Giải phóng cấu hình động| Microservices[User, Product, Order, Payment Services]
    Microservices -->|Kết nối pooling HikariCP| PostgreSQL[PostgreSQL Instance / AWS RDS]
```

---

## PART 1: THIẾT LẬP & CẤU TRÚC BIẾN MÔI TRƯỜNG (ENV)

Quản lý biến môi trường trong mô hình Microservices cần được phân tách thành các tầng lớp rõ ràng (Layered Env Management) để tránh việc rò rỉ mã bảo mật (Secrets Leak) lên Git.

### 1. Phân Tầng Quản Lý Biến Môi Trường

#### Tầng 1: File Cấu Hình Gốc `.env` (Đặt ở thư mục gốc dự án)
*   **Mục đích**: Chứa toàn bộ các biến môi trường của nhà phát triển (Local Developer credentials).
*   **Quy tắc**: Tệp `.env` này được đưa vào `.gitignore` để tránh đẩy lên GitHub. Chúng ta sẽ tạo một tệp `.env.example` làm mẫu.
*   **Ví dụ nội dung `.env`**:
    ```env
    # --- DATABASE CONFIG ---
    DB_HOST=postgres-db
    DB_PORT=5432
    DB_USER=ecommerce
    DB_PASSWORD=my_secure_dev_password
    
    # --- REDIS CONFIG ---
    REDIS_HOST=redis-cache
    REDIS_PORT=6379
    
    # --- KAFKA CONFIG ---
    KAFKA_BOOTSTRAP_SERVERS=kafka:29092
    
    # --- SECURITY ---
    JWT_SECRET_KEY=9a2f7c385b1e4a6d8c0e2b4f6a8e0c2d4f6a8b0c2d4e6f8a0b2c4d6e8f0
    ```

#### Tầng 2: Docker Compose (`infra/docker/docker-compose.yml`)
*   **Mục đích**: Đọc trực tiếp từ tệp `.env` và tiêm (inject) vào các container của microservices.
*   **Ví dụ**:
    ```yaml
      user-service:
        environment:
          - SPRING_PROFILES_ACTIVE=dev
          - SPRING_DATASOURCE_URL=jdbc:postgresql://${DB_HOST}:${DB_PORT}/user_db
          - SPRING_DATASOURCE_USERNAME=${DB_USER}
          - SPRING_DATASOURCE_PASSWORD=${DB_PASSWORD}
          - JWT_SECRET=${JWT_SECRET_KEY}
    ```

#### Tầng 3: Spring Cloud Config Server (`config-repo/`)
*   **Mục đích**: Lưu cấu hình ứng dụng động. Các tệp YAML trong `config-repo` sẽ sử dụng cú pháp **Spring Placeholder** để nhận biến từ môi trường Docker/OS:
    ```yaml
    # config-repo/application-dev.yml
    spring:
      datasource:
        url: ${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/default_db}
        username: ${SPRING_DATASOURCE_USERNAME:ecommerce}
        password: ${SPRING_DATASOURCE_PASSWORD:password}
    ```
    *Ý nghĩa*: Nếu biến `SPRING_DATASOURCE_URL` không được tiêm vào OS, Spring sẽ tự động lấy giá trị mặc định sau dấu hai chấm `:`.

#### Tầng 4: Frontend (Vite)
*   **Quy tắc**: Chỉ các biến bắt đầu bằng tiền tố `VITE_` mới được Vite nạp vào ứng dụng để hiển thị ra Client.
*   **Tệp**: `apps/frontend/.env.development` và `apps/frontend/.env.production`
*   **Ví dụ**:
    ```env
    VITE_API_GATEWAY_URL=http://localhost:8080/api/v1
    ```

---

## PART 2: CẤU TRÚC KẾT NỐI DATABASE TRIỆT ĐỂ

Áp dụng mô hình **Database-Per-Service** độc lập cho kiến trúc Microservices để đảm bảo tính cô lập dữ liệu (Data Isolation).

### 1. Phân Tách Database Vật Lý (Dev vs Prod)

*   **Tại môi trường Dev (Local PostgreSQL Container)**:
    *   Sử dụng tệp script khởi tạo [init-databases.sql](file:///d:/ecommerce-fullstack/ecommerce-microservices-workspace/infra/docker/init-scripts/init-databases.sql) để tự động tạo 4 cơ sở dữ liệu riêng biệt khi container chạy lần đầu:
        1.  `user_db` (Quản lý người dùng, auth)
        2.  `product_db` (Quản lý kho, sản phẩm, danh mục)
        3.  `order_db` (Quản lý đơn hàng, giỏ hàng)
        4.  `payment_db` (Lịch sử giao dịch thanh toán)
*   **Tại môi trường Production (AWS RDS PostgreSQL)**:
    *   Tạo 4 Endpoint cơ sở dữ liệu riêng biệt (hoặc 4 Schemas/Databases cô lập trong 1 cụm RDS Cluster lớn).
    *   **Bắt buộc** bật kết nối SSL để mã hóa đường truyền dữ liệu giữa AWS EC2 và AWS RDS:
        ```yaml
        spring:
          datasource:
            url: jdbc:postgresql://rds-endpoint:5432/user_db?sslmode=require
        ```

### 2. Quản Lý Migration Bằng Flyway (Không Dùng Auto-DDL)

Tuyệt đối cấm sử dụng cấu hình `spring.jpa.hibernate.ddl-auto=update` trên production vì có thể dẫn đến mất mát hoặc thay đổi cấu trúc bảng không kiểm soát.

**Đề xuất thiết lập Flyway cho từng Microservice:**
1.  Thêm dependency trong `build.gradle` của các service:
    ```groovy
    implementation 'org.flywaydb:flyway-core'
    ```
2.  Cấu hình tắt DDL-Auto của Hibernate và bật Flyway:
    ```yaml
    spring:
      jpa:
        hibernate:
          ddl-auto: validate # Chỉ kiểm tra tính khớp, không tự động sửa cấu trúc
      flyway:
        enabled: true
        baseline-on-migrate: true # Thiết lập baseline cho DB hiện tại
    ```
3.  Tạo thư mục migration trong mỗi service: `src/main/resources/db/migration/`.
4.  Các tệp migration tuân thủ đặt tên: `V1__init_db_schema.sql`, `V2__add_new_fields.sql`, v.v.

### 3. Tối Ưu Hóa Connection Pooling (HikariCP)

HikariCP là thư viện kết nối mặc định của Spring Boot 3. Cần cấu hình giới hạn kết nối (pool size) chặt chẽ cho từng Service để tránh việc quá tải RDS Connection limits.

**Cấu hình Hikari khuyến nghị trong `config-repo/application.yml`**:
```yaml
spring:
  datasource:
    hikari:
      minimum-idle: 5 # Số lượng connection rảnh tối thiểu luôn giữ trong pool
      maximum-pool-size: 20 # Số lượng connection tối đa mà 1 instance của service được phép mở
      idle-timeout: 300000 # 5 phút rảnh thì đóng bớt connection
      max-lifetime: 1800000 # 30 phút sẽ giải phóng connection cũ để tránh bộ nhớ rò rỉ
      connection-timeout: 20000 # 20 giây không kết nối được sẽ báo lỗi ngay (tránh nghẽn request)
```

### 4. Mã Hóa Mật Khẩu Database (Jasypt Protection)

Để ngăn chặn việc mật khẩu Database bị lộ khi đẩy code lên git, sử dụng thư viện **Jasypt** để mã hóa mật khẩu trong tệp cấu hình YAML.

1.  Thêm dependency vào `common-module`:
    ```groovy
    implementation 'com.github.ulisesbocchio:jasypt-spring-boot-starter:3.0.5'
    ```
2.  Mã hóa mật khẩu database của bạn sang chuỗi mã hóa (ví dụ: `ENC(aBcDeFg1234567=)`).
3.  Cấu hình trong `application.yml` gửi đi:
    ```yaml
    spring:
      datasource:
        password: ENC(aBcDeFg1234567=)
    ```
4.  Khi khởi chạy ứng dụng Java, nạp khóa giải mã duy nhất qua tham số Command Line (Khóa này được cấu hình an toàn trên AWS EC2 hoặc GitHub Secrets):
    ```bash
    java -Djasypt.encryptor.password=my_secret_encryption_key -jar user-service.jar
    ```

---

## DANH SÁCH VIỆC CẦN LÀM (TODO LIST) ĐỂ TRIỂN KHAI

- [ ] 1. Tạo tệp `.env.example` tại gốc thư mục dự án để làm mẫu cho lập trình viên.
- [ ] 2. Tách cấu hình cơ sở dữ liệu trong `apps/backend/` từ hardcode sang các biến môi trường có placeholder mặc định (`${DB_PASSWORD:password}`).
- [ ] 3. Tích hợp `Flyway` vào các service cần kết nối DB: `user-service`, `product-service`, `order-service`, `payment-service`.
- [ ] 4. Bổ sung cấu hình HikariCP tối ưu hóa pooling cho từng microservice trong `config-repo/application.yml`.
- [ ] 5. Thiết lập mã hóa Jasypt cho mật khẩu Database.
