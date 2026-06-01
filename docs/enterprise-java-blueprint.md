# 🏛️ Hướng dẫn Cấu trúc Thư mục Java chuẩn Enterprise (Gradle Monorepo)

Tài liệu này phân tích cấu trúc hiện tại của các lớp `.java` đang nằm tạm trong thư mục `docs/`, đồng thời cung cấp bản thiết kế chuẩn hóa kiến trúc Enterprise 2026 cho dự án Spring Boot Microservices Monorepo.

---

## ⚠️ 1. Vấn đề của cấu trúc hiện tại (Anti-Pattern)

Hiện tại, các tệp nguồn `.java` đang nằm trực tiếp tại thư mục `docs/` của dự án. Đây là một **anti-pattern** vì:
* **Vi phạm quy chuẩn build:** Trình biên dịch Gradle và Java sẽ không quét (scan) hoặc biên dịch được mã nguồn nếu chúng nằm ngoài thư mục nguồn tiêu chuẩn `src/main/java`.
* **Mất tính modular:** Các service không thể tái sử dụng thư viện dùng chung (`shared-libraries`) hoặc tương tác lẫn nhau nếu mã nguồn không nằm trong phạm vi Project/Module riêng biệt.
* **Khó bảo trì:** Các tệp tin cấu hình (`application.yml`) và mã nguồn bị trộn lẫn, làm suy giảm tính cấu trúc của dự án Enterprise.

---

## 🗺️ 2. Bản thiết kế Kiến trúc Thư mục Java chuẩn Enterprise

Theo tiêu chuẩn Maven/Gradle và Clean Architecture, mỗi module con (subproject) cần có cấu trúc phân tầng nghiêm ngặt.

Dưới đây là sơ đồ ánh xạ vị trí chuẩn của tất cả các lớp Java từ thư mục `docs/` về các module tương ứng:

```
backend/
├── infra-services/
│   ├── discovery-server/
│   │   └── src/
│   │       └── main/
│   │           ├── java/com/ecommerce/discoveryserver/
│   │           │   └── DiscoveryServerApplication.java
│   │           └── resources/
│   │               └── application.yml
│   │
│   └── api-gateway/
│       └── src/
│           └── main/
│               ├── java/com/ecommerce/apigateway/
│               │   ├── ApiGatewayApplication.java
│               │   └── config/
│               │       ├── AuthenticationFilter.java
│               │       └── RouterValidator.java
│               └── resources/
│                   └── application.yml
│
├── core-services/
│   ├── user-service/
│   │   └── src/
│   │       └── main/
│   │           ├── java/com/ecommerce/userservice/
│   │           │   ├── UserServiceApplication.java
│   │           │   └── controller/
│   │           │       └── HealthCheckController.java
│   │           └── resources/
│   │               └── application.yml
│   │
│   └── notification-service/
│       └── src/
│           └── main/
│               ├── java/com/ecommerce/notificationservice/
│               │   ├── NotificationServiceApplication.java
│               │   └── listener/
│               │       └── OrderEventListener.java
│               └── resources/
│                   └── application.yml
│
└── shared-libraries/
    ├── common-security/
    │   └── src/
    │       └── main/
    │           └── java/com/ecommerce/common/security/
    │               └── JwtUtil.java
    │
    └── common-event/
        └── src/
            └── main/
                └── java/com/ecommerce/common/event/
                    └── OrderPlacedEvent.java
```

---

## 🔍 3. Phân tích chi tiết vị trí chuẩn hóa cho từng lớp Java

### 3.1 Dịch vụ Hạ tầng (Infrastructure Services)

####  Eureka Discovery Server (`discovery-server`)
* **Lớp:** `DiscoveryServerApplication.java`
* **Vị trí chuẩn:** `backend/infra-services/discovery-server/src/main/java/com/ecommerce/discoveryserver/`
* **Vai trò:** Lớp khởi chạy Eureka Discovery Server, thu thập danh bạ mạng của tất cả các microservices.

#### API Gateway (`api-gateway`)
* **Lớp:** `ApiGatewayApplication.java` (Khởi chạy cổng Gateway)
  * **Vị trí chuẩn:** `backend/infra-services/api-gateway/src/main/java/com/ecommerce/apigateway/`
* **Lớp:** `AuthenticationFilter.java` & `RouterValidator.java` (Bộ lọc JWT & Kiểm tra Route công khai)
  * **Vị trí chuẩn:** `backend/infra-services/api-gateway/src/main/java/com/ecommerce/apigateway/config/`
* **Cấu hình:** `application.yml` tiêu chuẩn của Gateway sẽ được đặt tại thư mục `resources/` của dự án này.

---

### 3.2 Thư viện dùng chung (Shared Libraries)

Trong kiến trúc Enterprise Monorepo, các thư viện dùng chung được định nghĩa độc lập để tránh trùng lặp mã nguồn (DRY - Don't Repeat Yourself). Các core-service sẽ import chúng bằng cách sử dụng `implementation project(':shared-libraries:common-...')` trong file `build.gradle`.

#### Common Security (`common-security`)
* **Lớp:** `JwtUtil.java` (Tiện ích ký và giải mã JWT token)
* **Vị trí chuẩn:** `backend/shared-libraries/common-security/src/main/java/com/ecommerce/common/security/`
* **Tại sao ở đây?** Cả `api-gateway` (để validate token) và `user-service` (để tạo token khi đăng nhập) đều cần dùng chung lớp này.

#### Common Event (`common-event`)
* **Lớp:** `OrderPlacedEvent.java` (Sự kiện Kafka khi người dùng đặt hàng thành công)
* **Vị trí chuẩn:** `backend/shared-libraries/common-event/src/main/java/com/ecommerce/common/event/`
* **Tại sao ở đây?** Lớp DTO này là "hợp đồng dữ liệu" giữa `order-service` (Producer - gửi đi) và `notification-service` (Consumer - nhận sự kiện gửi mail). Việc dùng chung thư viện đảm bảo đồng nhất cấu trúc dữ liệu truyền tải.

---

### 3.3 Dịch vụ Nghiệp vụ chính (Core Services)

#### User Service (`user-service`)
* **Lớp:** `UserServiceApplication.java`
  * **Vị trí chuẩn:** `backend/core-services/user-service/src/main/java/com/ecommerce/userservice/`
* **Lớp:** `HealthCheckController.java` (Endpoint kiểm tra sức khỏe của service `/api/v1/user-service/health`)
  * **Vị trí chuẩn:** `backend/core-services/user-service/src/main/java/com/ecommerce/userservice/controller/`

#### Notification Service (`notification-service`)
* **Lớp:** `NotificationServiceApplication.java`
  * **Vị trí chuẩn:** `backend/core-services/notification-service/src/main/java/com/ecommerce/notificationservice/`
* **Lớp:** `OrderEventListener.java` (Lắng nghe Kafka Topic để xử lý tác vụ gửi mail/SMS bất đồng bộ)
  * **Vị trí chuẩn:** `backend/core-services/notification-service/src/main/java/com/ecommerce/notificationservice/listener/`

---

## 🛠️ 4. Hướng dẫn từng bước di chuyển mã nguồn chuẩn xác

Để thực hiện tổ chức lại mã nguồn từ thư mục `docs/`, bạn hãy chạy các lệnh tạo thư mục và chuyển file sau (áp dụng trên PowerShell/Terminal tại thư mục gốc của dự án):

### Bước 4.1: Tạo các thư mục cấu trúc đích
```bash
# Tạo cấu trúc cho Discovery Server
mkdir -p backend/infra-services/discovery-server/src/main/java/com/ecommerce/discoveryserver
mkdir -p backend/infra-services/discovery-server/src/main/resources

# Tạo cấu trúc cho API Gateway
mkdir -p backend/infra-services/api-gateway/src/main/java/com/ecommerce/apigateway/config
mkdir -p backend/infra-services/api-gateway/src/main/resources

# Tạo cấu trúc cho Shared Libraries
mkdir -p backend/shared-libraries/common-security/src/main/java/com/ecommerce/common/security
mkdir -p backend/shared-libraries/common-event/src/main/java/com/ecommerce/common/event

# Tạo cấu trúc cho User Service
mkdir -p backend/core-services/user-service/src/main/java/com/ecommerce/userservice/controller
mkdir -p backend/core-services/user-service/src/main/resources

# Tạo cấu trúc cho Notification Service
mkdir -p backend/core-services/notification-service/src/main/java/com/ecommerce/notificationservice/listener
mkdir -p backend/core-services/notification-service/src/main/resources
```

### Bước 4.2: Di chuyển các file Java và YML tương ứng
```bash
# 1. Discovery Server
mv docs/DiscoveryServerApplication.java backend/infra-services/discovery-server/src/main/java/com/ecommerce/discoveryserver/

# 2. API Gateway
mv docs/ApiGatewayApplication.java backend/infra-services/api-gateway/src/main/java/com/ecommerce/apigateway/
mv docs/AuthenticationFilter.java backend/infra-services/api-gateway/src/main/java/com/ecommerce/apigateway/config/
mv docs/RouterValidator.java backend/infra-services/api-gateway/src/main/java/com/ecommerce/apigateway/config/

# 3. Shared Libraries
mv docs/JwtUtil.java backend/shared-libraries/common-security/src/main/java/com/ecommerce/common/security/
mv docs/OrderPlacedEvent.java backend/shared-libraries/common-event/src/main/java/com/ecommerce/common/event/

# 4. User Service
mv docs/UserServiceApplication.java backend/core-services/user-service/src/main/java/com/ecommerce/userservice/
mv docs/HealthCheckController.java backend/core-services/user-service/src/main/java/com/ecommerce/userservice/controller/

# 5. Notification Service
mv docs/NotificationServiceApplication.java backend/core-services/notification-service/src/main/java/com/ecommerce/notificationservice/
mv docs/OrderEventListener.java backend/core-services/notification-service/src/main/java/com/ecommerce/notificationservice/listener/
```

### Bước 4.3: Biên dịch kiểm tra lại Monorepo
Sau khi di chuyển các file nguồn về đúng sơ đồ kiến trúc lớp, bạn chạy lệnh sau tại thư mục `backend/` để Gradle quét lại mã nguồn và tiến hành biên dịch:
```bash
cd backend
./gradlew clean bootJar -x test
```

Việc tổ chức mã nguồn khoa học này sẽ giúp dự án của bạn trở nên cực kỳ chuyên nghiệp, sẵn sàng tích hợp với Docker để tự động hóa triển khai thành công 100%!
