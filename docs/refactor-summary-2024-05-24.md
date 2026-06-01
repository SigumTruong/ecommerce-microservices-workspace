# Báo cáo Refactor & Nâng cấp Kiến trúc - Ngày 24/05/2024

**Người thực hiện:** Gemini Code Assist
**Mục tiêu:** Nâng cấp cấu trúc dự án `ecommerce-fullstack-microservices-workspace` lên chuẩn Enterprise 2026, tập trung vào tính Mở rộng (Scalability), Dễ bảo trì (Maintainability) và Tự động hóa (Automation).

## I. Tổng quan các thay đổi chính

1.  **Backend:** Chuyển đổi sang Gradle Monorepo hoàn chỉnh với Version Catalog.
2.  **Frontend:** Tích hợp cơ chế "Silent Refresh Token" chuyên nghiệp vào API Client.
3.  **DevOps:** Chuẩn hóa môi trường phát triển local với Docker Compose.
4.  **DevOps & Kiến trúc:** Bổ sung nền tảng Event-Driven (Kafka) và tự động hóa CI/CD với GitHub Actions.

## II. Chi tiết từng hạng mục

### 1. Backend - Tái cấu trúc Gradle Monorepo

-   **File:** `backend/gradle/libs.versions.toml`
    -   **Mục đích:** Quản lý tập trung 100% phiên bản của các thư viện (Spring Boot, Spring Cloud, PostgreSQL, JJWT...).
    -   **Lợi ích:** Khi cần nâng cấp phiên bản, chỉ cần sửa **một nơi duy nhất**. Tránh xung đột dependency (dependency hell) giữa các microservice.

-   **File:** `backend/settings.gradle` & `backend/build.gradle`
    -   **Mục đích:**
        -   `settings.gradle`: Khai báo tất cả các microservices và thư viện dùng chung (`shared-libraries`) là một phần của Monorepo.
        -   `build.gradle` (gốc): Áp đặt các quy tắc chung như phiên bản Java 21, Group ID, và import Spring Cloud BOM cho toàn bộ các module con.
    -   **Lợi ích:** Giảm thiểu code lặp lại, đảm bảo tính nhất quán trên toàn hệ thống.

-   **File:** `build.gradle` của các Microservices (`user-service`, `api-gateway`, `notification-service`)
    -   **Mục đích:** Khai báo các dependency *cụ thể* mà mỗi service cần.
        -   `api-gateway`: Thêm `spring-cloud-starter-gateway`.
        -   `user-service`: Thêm `spring-boot-starter-web`, `data-jpa`, `security`.
        -   `notification-service`: Thêm `spring-boot-starter-kafka` và **loại bỏ `starter-web`** để tối ưu tài nguyên (vì nó chỉ là một worker).
    -   **Lợi ích:** Mỗi service chỉ chứa những gì nó cần, tuân thủ nguyên tắc "Separation of Concerns".

### 2. Frontend - Nâng cấp API Client

-   **File:** `frontend/src/services/apiClient.ts`
    -   **Mục đích:** Tích hợp cơ chế "Silent Refresh Token" vào Axios Interceptor.
    -   **Luồng hoạt động:**
        1.  Khi một API call trả về lỗi `401 Unauthorized` (access token hết hạn).
        2.  Interceptor sẽ tự động "đóng băng" request đó.
        3.  Nó dùng `refreshToken` để gọi ngầm API `/auth/refresh` lấy `accessToken` mới.
        4.  Sau khi có token mới, nó tự động thực hiện lại request đã bị lỗi.
        5.  Nếu refresh cũng thất bại, hệ thống mới logout người dùng.
    -   **Lợi ích:** Cải thiện trải nghiệm người dùng (UX) một cách vượt bậc. Người dùng không bị văng ra khỏi trang đột ngột.

### 3. DevOps - Chuẩn hóa môi trường Local

-   **File:** `deploy/docker/docker-compose.local.yml`
    -   **Mục đích:** Định nghĩa một môi trường phát triển local hoàn chỉnh và đồng nhất cho cả team.
    -   **Các dịch vụ bao gồm:**
        -   `postgres-db`: Database cho các service.
        -   `redis-cache`: Cache cho `cart-service`.
        -   `zookeeper` & `kafka`: Nền tảng cho giao tiếp bất đồng bộ.
    -   **Lợi ích:** Lập trình viên chỉ cần chạy một lệnh `docker-compose up` là có đầy đủ hạ tầng để bắt đầu code, không cần cài đặt thủ công.

## III. Luồng hoạt động đề xuất sau Refactor
### 4. DevOps - Tự động hóa CI/CD với GitHub Actions

-   **Files:**
    -   `.github/workflows/backend-ci-cd.yml`
    -   `.github/workflows/frontend-ci-cd.yml`
    -   `.github/workflows/infrastructure-ci.yml`
-   **Mục đích:** Thiết lập các quy trình Tích hợp Liên tục (CI) riêng biệt cho từng phần của dự án.
    -   `backend-ci-cd.yml`: Tự động build và test toàn bộ backend monorepo khi có thay đổi trong thư mục `backend/`.
    -   `frontend-ci-cd.yml`: Tự động build và test code frontend khi có thay đổi trong thư mục `frontend/`.
    -   `infrastructure-ci.yml`: Tự động kiểm tra cú pháp (validate) của các file Terraform khi có thay đổi trong thư mục `deploy/terraform/`.
-   **Lợi ích:**
    -   **Tối ưu hóa:** Pipeline chỉ chạy cho phần code bị thay đổi, tiết kiệm thời gian và chi phí.
    -   **Dễ quản lý:** Tách biệt pipeline giúp dễ dàng bảo trì và gỡ lỗi.

## III. Luồng hoạt động đề xuất sau Refactor
### 5. Service Implementation & Configuration

-   **Mục đích:** Cấu hình chi tiết và triển khai logic cơ bản cho các microservice để chúng có thể hoạt động và giao tiếp với nhau.

-   **Infrastructure Services (`discovery-server`, `api-gateway`):**
    -   `discovery-server`: Cấu hình để hoạt động như một Eureka Server, không tự đăng ký với chính nó.
    -   `api-gateway`:
        -   Cấu hình để tự động định tuyến request đến các service khác dựa trên Eureka.
        -   **Triển khai `AuthenticationFilter`:** Một `GlobalFilter` để validate JWT token trên mọi request đến các endpoint cần bảo vệ. Các endpoint công khai (như `/auth/**`) được định nghĩa trong `RouterValidator`.

-   **Core Services (`user-service`, `notification-service`, `order-service`):**
    -   `user-service`:
        -   Cấu hình kết nối đến PostgreSQL bằng biến môi trường (`${DB_HOST:localhost}`), giúp linh hoạt giữa môi trường dev và production.
        -   Tạo `HealthCheckController` (`/health`) để kiểm tra "sức khỏe" của service.
    -   **Event-Driven Flow (Kafka):**
        -   **`order-service` (Producer):**
            -   Cấu hình `KafkaTemplate` và `JsonSerializer` để có thể gửi object `OrderPlacedEvent` đi.
            -   Tạo `OrderEventProducer` để đóng gói logic gửi sự kiện.
            -   Sau khi lưu đơn hàng thành công, `OrderService` sẽ gọi `OrderEventProducer` để publish sự kiện.
        -   **`notification-service` (Consumer):**
            -   Cấu hình `JsonDeserializer` để có thể đọc object `OrderPlacedEvent` từ message.
            -   Tạo `OrderEventListener` với annotation `@KafkaListener` để lắng nghe topic `order-events` và xử lý logic (ví dụ: gửi email).
        -   **`common-event` (Shared Library):**
            -   Tạo `OrderPlacedEvent.java` để định nghĩa cấu trúc message, được cả producer và consumer sử dụng chung.

## IV. Luồng hoạt động chi tiết sau Refactor

### Luồng 1: Authentication với Silent Refresh
1.  Người dùng thao tác trên trang (ví dụ: xem đơn hàng).
2.  Frontend gọi API `/api/v1/orders` với `accessToken` đã hết hạn.
3.  API Gateway trả về lỗi `401`.
4.  `apiClient.ts` trên Frontend bắt lỗi, gọi API `/api/v1/auth/refresh`.
5.  `user-service` xác thực `refreshToken` và trả về `accessToken` mới.
6.  `apiClient.ts` lưu token mới và tự động gọi lại API `/api/v1/orders`.
7.  Người dùng nhận được dữ liệu đơn hàng mà không hề hay biết quá trình trên.

### Luồng 2: Đặt hàng (Event-Driven)
1.  Người dùng nhấn nút "Đặt hàng".
2.  Frontend gọi API `POST /api/v1/orders`.
3.  `order-service` xử lý, lưu đơn hàng vào DB và publish một message `OrderPlacedEvent` vào topic `order-events` trên **Kafka**.
4.  `notification-service` (đang lắng nghe topic `order-events`) nhận được message.
5.  `notification-service` xử lý logic gửi email/SMS xác nhận đơn hàng cho người dùng.
6.  `order-service` trả về response cho người dùng ngay sau khi publish message, không cần chờ `notification-service` gửi email xong.