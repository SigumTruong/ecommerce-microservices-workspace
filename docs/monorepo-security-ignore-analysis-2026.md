# 🛡️ Phân Tích & Đề Xuất Ignore Tệp Tin Cấu Trúc Monorepo 2026

**Người thực hiện:** Antigravity (Google DeepMind Team)  
**Bối cảnh:** Sau đợt tái cấu trúc hệ thống (Refactor Summary - 06/06/2026), cấu trúc dự án đã chuyển đổi từ cấu trúc phẳng cũ sang cấu trúc **Monorepo tổ chức mới (Apps, Libs, Infra, Config Layout)**. Sự thay đổi này làm phát sinh các tệp tin/thư mục mới cần được bảo mật và loại bỏ khỏi Git để tránh rò rỉ dữ liệu hoặc đẩy rác lên repository.

---

## 🏛️ Phần I: Phân Tích Các Tệp Tin/Thư Mục Phát Sinh Cần Ignore

### 1. Thay đổi vị trí Dữ liệu Docker local (`infra/docker/data/`)
* **Vấn đề**: Ở cấu trúc cũ, dữ liệu Postgres/Redis/Kafka được lưu ở `deploy/docker/data/`. Sau refactor, toàn bộ folder `deploy/` đã bị xóa bỏ và chuyển thành `/infra/docker/`. 
* **Nguy cơ**: Nếu giữ nguyên rule `.gitignore` cũ (`deploy/docker/data/`), Git sẽ bắt đầu quét và cố gắng commit toàn bộ thư mục dữ liệu vật lý của Database sinh ra ở `/infra/docker/data/` hoặc `/infra/docker/postgres-data/`... Điều này cực kỳ nguy hiểm vì dữ liệu local có thể nặng hàng GB và chứa thông tin nhạy cảm.
* **Giải pháp**: Xóa rule cũ và thay thế bằng `infra/docker/data/` cùng các folder dữ liệu ảo liên quan.

### 2. Các công cụ quản lý Monorepo (`Turborepo` & `pnpm`)
* **Vấn đề**: Việc tích hợp Turborepo và pnpm vào Monorepo sẽ sinh ra các thư mục cache và log cục bộ.
* **Các thư mục cần chặn**:
  * `.turbo/`: Thư mục chứa log và cache build của Turborepo. Không được push lên Git vì nó mang tính cá nhân hóa của từng máy dev.
  * `.pnpm-store/` hoặc `node_modules/.pnpm/`: Thư mục store của pnpm.
  * `*.pnpm-debug.log`: File log sinh ra khi lệnh cài đặt của pnpm bị lỗi.

### 3. Các tệp tin cấu hình môi trường `.env` phân tán
* **Vấn đề**: Mặc dù đã chặn `.env` và `.env.*`, nhưng trong cấu trúc Monorepo, lập trình viên có thể tạo các file `.env` cục bộ ở các thư mục sâu hơn như `/apps/frontend/.env.local`, `/infra/docker/.env`...
* **Giải pháp**: Đảm bảo các rule chặn `.env` được viết dưới dạng toàn cục (global) và không bị giới hạn bởi đường dẫn tương đối.

---

## 🛠️ Phần II: Thực Thi Cập Nhật `.gitignore` Cho Monorepo 2026

Dưới đây là nội dung tệp [.gitignore](file:///d:/ecommerce-fullstack/ecommerce-microservices-workspace/.gitignore) đã được tối ưu hóa toàn diện:

```gitignore
# IDEs
.idea/
.vscode/
*.iml

# Gradle
.gradle/
build/
!gradle/wrapper/gradle-wrapper.jar

# Frontend (React/TS - Turborepo/pnpm)
node_modules/
dist/
.next/
.env
.env.*
.turbo/
.pnpm-store/
*.pnpm-debug.log

# E2E Testing
test-results/
playwright-report/
playwright/.cache/

# Terraform (DevOps IaC)
.terraform/
*.tfstate
*.tfstate.backup

# Docker & OS
.DS_Store
*.log

# Local Data (Databases, Kafka, Redis from Docker Compose)
# Cập nhật đường dẫn mới sau đợt refactor 06/06/2026
infra/docker/data/
infra/docker/postgres_prod_data/
infra/docker/postgres-data/

# ==========================================
# ENTERPRISE SECURITY PROTECTIONS 2026
# ==========================================

# Khóa bảo mật & SSH Keys (Ngăn chặn lộ file key.pem của AWS)
*.pem
*.key
*.pub
id_rsa
id_dsa

# Java SSL & Chữ ký số Keystores
*.jks
*.keystore
*.p12
*.pfx

# Thư mục chứa dữ liệu lưu trữ vật lý của Docker Local
**/postgres-data/
**/redis-data/
**/kafka-data/
**/zookeeper-data/
.data/

# Tệp tin Credentials và API Keys Cloud
credentials.json
*aws*.json
gcp-key.json
secrets.json

# Cấu hình chứa mật khẩu cục bộ của Lập trình viên
**/application-local.yml
**/application-secret.yml
**/application-local.properties
```
