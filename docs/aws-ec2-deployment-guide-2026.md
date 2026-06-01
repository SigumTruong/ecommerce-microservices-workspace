# Cẩm nang Triển khai Docker Microservices lên AWS EC2 - Chuẩn Enterprise 2026

Tài liệu này hướng dẫn chi tiết các bước từ việc chuẩn bị khóa bảo mật `key.pem`, cài đặt môi trường trên AWS EC2, tối ưu hóa quá trình build và chạy Docker Compose đạt chuẩn bảo mật doanh nghiệp năm 2026.

---

## 🏛️ Tổng quan Kiến trúc Triển khai

```mermaid
flowchart TD
    Internet([Internet]) -->|Port 80/443| EC2[AWS EC2 Instance Host]
    subgraph EC2[AWS EC2 Instance Host]
        direction TB
        subgraph FrontendContainer[Frontend Nginx Container - Non-root]
            Nginx[Nginx Web Server :8080]
        end
        subgraph GatewayContainer[API Gateway Container - Non-root]
            Gateway[Spring Cloud Gateway :8080]
        end
        subgraph CoreServices[Core Business Services]
            UserServ[User Service]
            ProdServ[Product Service]
            OrdServ[Order Service]
            CartServ[Cart Service]
            PayServ[Payment Service]
            NotifServ[Notification Service]
        end
        subgraph InfraServices[Infrastructure Layer]
            Postgres[(PostgreSQL DB)]
            Redis[(Redis Cache)]
            Kafka[(Apache Kafka)]
        end
    end

    Internet -->|HTTP| Nginx
    Nginx -->|SPA Router| Nginx
    Nginx -->|/api/*| Gateway
    Gateway -->|Internal Routing| CoreServices
    CoreServices -->|State Store| Redis
    CoreServices -->|Relational Data| Postgres
    CoreServices -->|Event Driven| Kafka
```

---

## 🔑 Bước 1: Bảo mật và sử dụng File `key.pem`

AWS cung cấp file Private Key `key.pem` dùng để SSH an toàn vào EC2. Bạn cần cấu hình quyền truy cập (Permission) chặt chẽ cho file này, nếu không SSH Client sẽ từ chối kết nối vì lý do bảo mật.

### Trên Linux hoặc macOS (Terminal)
Chạy lệnh phân quyền chỉ cho phép chủ sở hữu đọc file:
```bash
chmod 400 /path/to/key.pem
```

### Trên Windows (PowerShell)
Windows quản lý quyền truy cập qua ACL (Access Control Lists). Chạy các lệnh sau trong PowerShell để gỡ bỏ quyền của người dùng khác và chỉ giữ lại quyền cho user hiện tại:
```powershell
# Vô hiệu hóa tính năng kế thừa quyền (Inheritance)
icacls.exe "C:\path\to\key.pem" /inheritance:r

# Cấp quyền đọc duy nhất cho tài khoản User hiện tại của bạn
$env:UserName
icacls.exe "C:\path\to\key.pem" /grant:r "${env:UserName}:R"
```

---

## 🌐 Bước 2: Kết nối SSH vào AWS EC2

Sử dụng lệnh SSH thông qua file key.pem. (Giả định bạn sử dụng hệ điều hành Ubuntu Server trên EC2, user mặc định là `ubuntu`):

```bash
ssh -i /path/to/key.pem ubuntu@<IP_CONG_CONG_EC2>
```

> [!NOTE]
> Đảm bảo rằng trong **AWS Security Group** của EC2, bạn đã mở các cổng sau:
> * **Cổng 22 (SSH)**: Giới hạn IP của bạn truy cập để bảo mật.
> * **Cổng 80 (HTTP)**: Mở công khai (`0.0.0.0/0`) để khách hàng truy cập Frontend.
> * **Cổng 443 (HTTPS)**: Mở công khai khi cấu hình SSL/TLS sau này.

---

## 🛠️ Bước 3: Cài đặt Docker & Docker Compose trên EC2

Sau khi đã SSH thành công vào EC2, chạy script cài đặt Docker Engine và Docker Compose v2 chính hãng:

```bash
# 1. Cập nhật danh sách gói
sudo apt-get update -y

# 2. Cài đặt các gói phụ trợ cần thiết
sudo apt-get install -y ca-certificates curl gnupg lsb-release

# 3. Thêm khóa GPG chính thức của Docker
sudo mkdir -m 0755 -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# 4. Thiết lập repository Docker ổn định
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 5. Cài đặt Docker Engine và Docker Compose plugin
sudo apt-get update -y
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# 6. Khởi động và cấu hình Docker tự chạy khi khởi động máy ảo
sudo systemctl enable docker
sudo systemctl start docker

# 7. Thêm user 'ubuntu' vào nhóm 'docker' để chạy lệnh không cần 'sudo'
sudo usermod -aG docker ubuntu

# ĐĂNG XUẤT và ĐĂNG NHẬP lại SSH để cấu hình group docker có hiệu lực!
exit
ssh -i /path/to/key.pem ubuntu@<IP_CONG_CONG_EC2>
```

Kiểm tra cài đặt thành công:
```bash
docker --version
docker compose version
```

---

## 📦 Bước 4: Chuyển mã nguồn lên AWS EC2

Có 2 cách tiếp cận chuẩn để triển khai mã nguồn lên máy chủ:

### Cách A: Thông qua Git (Khuyên dùng cho DevOps)
Tạo Private Repository trên GitHub/GitLab, sau đó clone trực tiếp trên EC2:
```bash
# Cấu hình SSH Key trên EC2 kết nối với GitHub hoặc dùng HTTPS Token
git clone <URL_REPOS_CUA_BAN> ecommerce-project
cd ecommerce-project
```

### Cách B: Upload thủ công từ Local bằng `scp`
Nếu bạn muốn đẩy trực tiếp mã nguồn hiện tại từ máy Local của mình lên EC2:
```bash
# Chạy lệnh này trên máy Local Windows của bạn
scp -i C:\path\to\key.pem -r d:\ecommerce-fullstack\ecommerce-microservices-workspace ubuntu@<IP_CONG_CONG_EC2>:/home/ubuntu/ecommerce-microservices-workspace
```

---

## 🚀 Bước 5: Thực hiện Build & Khởi chạy Docker Compose

Dưới đây là 2 phương án xây dựng hình ảnh (images) và khởi chạy:

### Phương án 1: Build ảnh trực tiếp trên Máy chủ EC2 (Đơn giản, Phù hợp thử nghiệm)
Để build trực tiếp, chúng ta chỉnh sửa nhẹ tệp `deploy/docker/docker-compose.prod.yml` để sử dụng cờ `build` cho các service thay vì trỏ tới Registry của Docker Hub.

1. Chuyển đến thư mục Docker Deployment:
   ```bash
   cd /home/ubuntu/ecommerce-microservices-workspace/deploy/docker
   ```

2. Tạo tệp cấu hình override hoặc thay thế nhẹ `docker-compose.prod.yml` để trỏ vào đường dẫn mã nguồn cục bộ để build. 
   *(Xem chi tiết file docker-compose.prod.build.yml được tạo bên dưới).*

3. Khởi chạy build và chạy nền toàn bộ hệ thống:
   ```bash
   docker compose -f docker-compose.prod.yml up --build -d
   ```

### Phương án 2: CI/CD Build & Push sang Registry (Quy chuẩn Doanh nghiệp 2026)
1. **Bước 1 (Local/CI-CD)**: Biên dịch Java JAR Monorepo cục bộ:
   ```bash
   ./gradlew clean bootJar
   ```
2. **Bước 2**: Sử dụng GitHub Actions hoặc lệnh Local để build ảnh Docker và push lên Docker Hub / AWS ECR:
   ```bash
   docker build -t yourdockerhub/user-service:latest ../backend/user-service
   docker push yourdockerhub/user-service:latest
   ```
3. **Bước 3 (Trên EC2)**: Chỉ cần kéo tệp `deploy/docker/docker-compose.prod.yml` và chạy lệnh kéo ảnh và khởi chạy tức thì (máy chủ EC2 không cần cài JDK, không tốn tài nguyên build):
   ```bash
   docker compose -f docker-compose.prod.yml pull
   docker compose -f docker-compose.prod.yml up -d
   ```

---

## 🔍 Bước 6: Kiểm tra Trạng thái và Logs trên EC2

Kiểm tra xem toàn bộ 11 container đã hoạt động ổn định chưa:
```bash
docker compose -f docker-compose.prod.yml ps
```

Xem logs thời gian thực của toàn bộ hệ thống hoặc từng service cụ thể để debug:
```bash
# Xem logs toàn bộ dịch vụ
docker compose -f docker-compose.prod.yml logs -f

# Chỉ xem logs của API Gateway hoặc User Service
docker compose -f docker-compose.prod.yml logs -f api-gateway
docker compose -f docker-compose.prod.yml logs -f user-service
```

Kiểm tra tài nguyên tiêu thụ trên máy chủ EC2 (CPU, RAM, Mạng):
```bash
docker stats
```

---

## 🔒 Khuyến nghị Bảo mật và Tự động hóa năm 2026
1. **Sử dụng Cloudflare / AWS ALB**: Che giấu IP thật của EC2, cấu hình SSL/TLS (HTTPS) chuẩn hóa ở tầng ngoài, loại bỏ việc tự quản lý SSL trong container.
2. **Docker Logs Rotation**: Giới hạn kích thước log của container tránh làm tràn đĩa cứng máy chủ EC2:
   Thêm phần này vào từng service trong `docker-compose.prod.yml`:
   ```yaml
   logging:
     driver: "json-file"
     options:
       max-size: "10m"
       max-file: "3"
   ```
3. **Môi trường Database Cô lập**: Trên môi trường Enterprise Product thực tế, hãy sử dụng **AWS RDS PostgreSQL** thay thế cho container `postgres-db` tự chạy để đảm bảo tính sẵn sàng cao (High Availability), tự động sao lưu (Auto Backup) và nhân bản dữ liệu (Read Replicas).
