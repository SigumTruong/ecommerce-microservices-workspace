# 🛠️ Báo cáo Chuẩn hóa & Hướng dẫn Kỹ thuật Spring Cloud Config Server Enterprise 2026

**Người thực hiện:** Antigravity (Google DeepMind Team)  
**Mục tiêu:** Thống kê toàn bộ các hạng mục đã refactor và giải thích chi tiết cấu trúc quản lý cấu hình tập trung kết hợp cơ chế phân tách môi trường Profile-Driven đạt tiêu chuẩn doanh nghiệp năm 2026 cho toàn bộ Monorepo E-Commerce Microservices.

---

## I. Thống kê Toàn bộ Công việc Refactor đã Thực hiện

Chúng ta đã tiến hành tích hợp thành công hệ thống quản lý cấu hình tập trung vào khung sườn Monorepo. Chi tiết các tệp tin đã được thay đổi hoặc tạo mới bao gồm:

1. **Khai báo & Tích hợp Module Config Server**:
   * **`backend/settings.gradle` [MODIFY]**: Đăng ký module `:config-server` mới dưới phân lớp hạ tầng (Infrastructure Services).
   * **`backend/gradle/libs.versions.toml` [MODIFY]**: Bổ sung hai thư viện lõi `spring-cloud-config-server` và `spring-cloud-starter-config` vào hệ thống Version Catalog tập trung của monorepo.
   * **`backend/config-server/build.gradle` [NEW]**: Khởi tạo cấu hình build cho server, kế thừa Spring Boot và Spring Cloud BOM tự động.
   * **`backend/config-server/src/main/java/com/ecommerce/configserver/ConfigServerApplication.java` [NEW]**: Lập trình class khởi chạy Spring Boot kết hợp annotation `@EnableConfigServer` và `@EnableDiscoveryClient`.
   * **`backend/config-server/src/main/resources/application.yml` [NEW]**: Cấu hình server chạy cổng `8888`, kích hoạt profile `native` trỏ vào đường dẫn đĩa mềm `./config-repo`.
   * **`backend/config-server/Dockerfile` [NEW]**: Thiết lập quy trình đóng gói Multi-stage Jar Layering kết hợp tài khoản thực thi không root `ecommerce` bảo mật tối đa.

2. **Xây dựng Kho Cấu hình Tập trung (`config-repo/`) [NEW/MODIFY]**:
   * Khởi tạo thư mục vật lý [backend/config-repo/](file:///d:/ecommerce-fullstack/ecommerce-microservices-workspace/backend/config-repo/).
   * **`config-repo/application.yml` [NEW]**: Khai báo cấu hình Eureka Discovery dùng chung cho toàn bộ các microservices con.
   * **Cấu hình động môi trường (dev / prod) cho 4 microservices nghiệp vụ** [NEW]:
     * `product-service-dev.yml` / `prod.yml`
     * `order-service-dev.yml` / `prod.yml`
     * `payment-service-dev.yml` / `prod.yml`
     * `cart-service-dev.yml` / `prod.yml`

3. **Refactor Chuyển dịch Cấu hình của Client Microservices [MODIFY]**:
   * **`build.gradle` các service con**: Nạp dependency `spring-cloud-starter-config` từ Version Catalog cho cả 4 services: `product-service`, `order-service`, `payment-service`, `cart-service`.
   * **`application.yml` nội bộ các service con**: Rút gọn toàn bộ file properties cục bộ của cả 4 services, chuyển hoàn toàn sang cơ chế import cấu hình động qua cổng `8888`.

4. **Tích hợp Kịch bản Chạy Container (Docker Compose) [MODIFY]**:
   * **`backend/docker-compose.yml`**: Bổ sung container `config-server-local` chạy trên cổng `8888`, thiết lập volume mount thư mục `config-repo` từ host và cấu hình `depends_on: config-server` cùng `CONFIG_SERVER_URL` cho tất cả 4 services nghiệp vụ. Lược bỏ hoàn toàn các biến môi trường database, redis, kafka cũ thừa thãi.
   * **`deploy/docker/docker-compose.prod.yml`**: Tích hợp container `config-server` sản xuất và cấu hình `depends_on` cho toàn bộ các service con.

---

## II. Phân tích Chiều sâu Kiến trúc Cấu hình chuẩn Enterprise 2026

### 1. Cơ chế Lưu trữ Cục bộ Động (`native` profile)
Thông thường, Spring Cloud Config Server kết nối trực tiếp tới một Git Repository từ xa (như GitHub/GitLab). Tuy nhiên, đối với môi trường phát triển (Development), việc phụ thuộc vào Internet và phải thực hiện lệnh `git push` mỗi lần sửa cấu hình sẽ gây tốn thời gian và làm gián đoạn luồng làm việc.

* **Giải pháp Kỹ thuật**: Chúng ta cấu hình `spring.profiles.active: native` kết hợp thuộc tính:
  ```yaml
  spring:
    cloud:
      config:
        server:
          native:
            search-locations: file:./config-repo
  ```
* **Cách hoạt động**: Config Server sẽ trực tiếp đọc các file YAML thô nằm trong thư mục `./config-repo` trên đĩa cứng máy chủ. Khi chạy Docker, chúng ta sử dụng **Volume Mount** để ánh xạ thư mục cấu hình từ máy thật vào trong container:
  ```yaml
  volumes:
    - ./config-repo:/app/config-repo
  ```
  Nhờ đó, khi bạn sửa đổi bất kỳ thông số nào trong tệp `product-service-dev.yml` ngoài Windows, container Config Server sẽ nhận diện được thay đổi lập tức mà không cần rebuild lại Docker Image!

---

### 2. Cơ chế Import Cấu hình của Spring Boot 3.x+ (`spring.config.import`)
Kể từ phiên bản Spring Boot 3.x, cơ chế nạp cấu hình truyền thống (`bootstrap.yml`) đã bị loại bỏ mặc định để chuyển sang cơ chế nạp an toàn và tối ưu hơn:

```yaml
spring:
  config:
    import: optional:configserver:${CONFIG_SERVER_URL:http://localhost:8888}
```
* **Tác dụng của cờ `optional:`**: Đây là yếu tố sống còn của kiến trúc Microservices. Cờ `optional:` hướng dẫn Spring Boot rằng: *"Nếu Config Server chưa kịp khởi động hoặc bị chập chờn mạng lúc khởi động, hãy tiếp tục khởi chạy ứng dụng bằng các thông số cấu hình mặc định (fallback) thay vì sập nguồn ngay lập tức."*
* **Tham số linh hoạt**: `${CONFIG_SERVER_URL:http://localhost:8888}` giúp ứng dụng tự động nhận diện URL của Config Server ở mọi môi trường (ở local chạy localhost, ở Docker chạy DNS `http://config-server:8888`).

---

### 3. Cơ chế Phân tách Môi trường Profile-Driven
Chúng ta đã cấu hình hai tệp cấu hình độc lập `product-service-dev.yml` và `product-service-prod.yml`.

* **Môi trường Dev (`dev`)**: Sử dụng cấu hình kết nối database local, cổng phát triển `8082`, bật SQL Log hiển thị trực quan để lập trình viên dễ dàng debug.
* **Môi trường Prod (`prod`)**: Sử dụng cấu hình kết nối database an toàn bảo mật, cổng chạy trong container `8080`, tắt SQL Log để tránh ghi file rác tràn ổ đĩa, và quan trọng nhất là cấu hình Hibernate `ddl-auto: validate` để ngăn chặn việc Spring Boot vô tình tự động thay đổi cấu trúc bảng thực tế gây lỗi dữ liệu doanh nghiệp.

Để chuyển đổi môi trường, bạn chỉ cần điều chỉnh duy nhất 1 biến môi trường tại Docker Compose:
```yaml
environment:
  - SPRING_PROFILES_ACTIVE=prod  # (Hoặc 'dev' tùy môi trường)
```

---

## III. Hướng dẫn Duy trì và Đưa Dịch vụ Khác lên Config Server

Khi bạn bắt tay vào code các dịch vụ tiếp theo (ví dụ `user-service`, `order-service`...), hãy làm theo các bước chuẩn hóa sau để đưa chúng lên hệ thống cấu hình tập trung:

### Bước 1: Khai báo thư viện client
Thêm dependency vào `build.gradle` của service con:
```groovy
dependencies {
    implementation libs.spring.cloud.starter.config
}
```

### Bước 2: Tạo tệp cấu hình tập trung
Tại thư mục [backend/config-repo/](file:///d:/ecommerce-fullstack/ecommerce-microservices-workspace/backend/config-repo/), bạn tạo 2 file cấu hình tương ứng với tên của dịch vụ:
1. `user-service-dev.yml` (Cấu hình cơ sở dữ liệu local)
2. `user-service-prod.yml` (Cấu hình cơ sở dữ liệu production)

*Lưu ý:* Các thông số cấu hình dùng chung như Eureka Server address đã được định nghĩa ở `application.yml` dùng chung, bạn không cần khai báo lại ở các file riêng biệt này nữa!

### Bước 3: Rút gọn cấu hình nội bộ của dịch vụ
Mở tệp `application.yml` nội bộ trong source code của microservice đó và rút gọn chỉ còn:
```yaml
spring:
  application:
    name: user-service # Trùng khớp với tiền tố tên file trên config-repo
  config:
    import: optional:configserver:${CONFIG_SERVER_URL:http://localhost:8888}
```
Khởi chạy và hệ thống sẽ tự động vận hành trơn tru!
