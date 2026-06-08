# 📋 Pre-Merge Checklist: Quy Chuẩn Kiểm Duyệt Code Trước Khi Lên Nhánh Main 2026

**Người thực hiện:** Antigravity (Google DeepMind Team)  
**Mục tiêu:** Cung cấp danh sách kiểm tra (Checklist) toàn diện về kiến trúc, mã nguồn, bảo mật và CI/CD. Đảm bảo toàn bộ hệ thống Monorepo đạt trạng thái "Pristine" (sạch bóng lỗi) và an toàn tuyệt đối trước khi thực hiện merge Pull Request vào nhánh Thánh địa `main` (Production).

---

## 🏛️ Sơ đồ Quy trình Kiểm duyệt Code (Merge Gate)

```
[ Nhánh develop / feature/* ]
             │
             ▼
┌──────────────────────────────────────┐
│  BƯỚC 1: TỰ KIỂM TRA (Self-Audit)     │
│  - Duyệt qua 4 nhóm Checklist dưới    │
└──────────────────┬───────────────────┘
                   │ (Pass 100% Checklist)
                   ▼
┌──────────────────────────────────────┐
│  BƯỚC 2: TẠO PULL REQUEST (PR)       │
│  - Kích hoạt GitHub CI chạy tự động   │
│  - Reviewer phê duyệt (Approve)      │
└──────────────────┬───────────────────┘
                   │ (Build CI Pass & Approved)
                   ▼
[ Nhánh main (Production Deploy) ]
```

---

## 🔍 Chi Tiết Danh Sách Kiểm Tra Pre-Merge

### 🗂️ Nhóm 1: Cấu trúc Monorepo & Dọn dẹp Thư mục
- [ ] **Loại bỏ file rác**: Đảm bảo không còn bất kỳ tệp tin backup nào (như `*.orig`, `*.bak`, `*.tmp`) hoặc các thư mục rỗng sinh ra trong quá trình di chuyển cấu trúc folder cũ.
- [ ] **Làm sạch common phẳng cũ**: Đảm bảo các thư mục dùng chung cũ (`backend/common-core/`, `backend/common-security/`, `backend/common-event/`) đã bị xóa hoàn toàn khỏi đĩa cứng vật lý để tránh gây nhầm lẫn import.
- [ ] **Turborepo & pnpm Sync**: Tệp `package.json` ở gốc, `pnpm-workspace.yaml`, và `turbo.json` phải đồng bộ chính xác phiên bản node/pnpm và khai báo đúng các workspaces.

### 🎨 Nhóm 2: Frontend (React SPA & FSD Layout)
- [ ] **Độ phủ Path Aliases**: Đảm bảo 100% các file import trong `src/` sử dụng alias `@components/*`, `@store/*`, `@pages/*`, v.v. Không được chứa đường dẫn tương đối dài (như `../../../../components/Button`).
- [ ] **Zero Debug Code**: Tìm kiếm và xóa sạch các hàm `console.log`, `alert()`, các đoạn comment chứa code thừa (Dead Code) hoặc code mock thử nghiệm không cần thiết.
- [ ] **Dual-Mode Verification**: Đảm bảo cờ cấu hình `VITE_API_MODE` (Live/Mock) hoạt động trơn tru. Khi chạy build, mặc định chế độ Live kết nối qua Gateway phải được ưu tiên.
- [ ] **Build Check Local**: Chạy lệnh `npm run build` trong `apps/frontend` trên máy local. Đảm bảo trình biên dịch TypeScript (`tsc`) và Vite không báo bất kỳ lỗi cảnh báo (Warning) hay lỗi biên dịch nào.

### ☕ Nhóm 3: Backend (Spring Boot & Gradle Monorepo)
- [ ] **Nhất quán Common Module**: Đảm bảo tất cả 6 microservices nghiệp vụ và API Gateway đều được trỏ dependency về `:common-module` duy nhất. Không tự ý viết đè (duplicate) các class DTO hay Security ở các module riêng biệt.
- [ ] **Đồng bộ hóa Flyway Migrations**:
  - [ ] Tên file migration đặt trong `src/main/resources/db/migration/` phải tuân thủ nghiêm ngặt cú pháp: `V1__init_db_schema.sql` (sử dụng **2 dấu gạch dưới** `__`).
  - [ ] File SQL phải được viết chuẩn hóa cú pháp PostgreSQL (hoặc DB đích tương ứng).
  - [ ] Kiểm tra xem đã gỡ hoàn toàn cấu hình tự động sửa bảng `ddl-auto: update` trong tất cả các tệp `-prod.yml` sang `ddl-auto: validate` chưa.
- [ ] **Mã hóa Secrets với Jasypt**:
  - [ ] Mọi mật khẩu nhạy cảm kết nối Database, Kafka credentials, JWT secret key trong các file YAML thuộc `config-repo/` phải được mã hóa bằng Jasypt dưới dạng `DEC(chuỗi_mã_hóa)`.
  - [ ] Tuyệt đối không commit mật khẩu dạng văn bản rõ (plaintext) lên repository.

### 🔐 Nhóm 4: DevOps, Docker & Bảo mật CI/CD
- [ ] **Rà soát `.gitignore`**: Kiểm tra trạng thái Git bằng lệnh `git status`. Đảm bảo các tệp tin log, thư mục lưu dữ liệu database (`infra/docker/data/`), tệp `.env` cá nhân, và đặc biệt là file khóa **`key.pem`** không nằm trong danh sách file đang được Git theo dõi (Staged files).
- [ ] **Đồng bộ Docker Compose**:
  - [ ] Kiểm tra `infra/docker/docker-compose.yml` (Local) và `infra/docker/docker-compose.prod.yml` (Prod). Đảm bảo tất cả các container microservices con đều phụ thuộc (`depends_on`) và trỏ URL biến môi trường kết nối chính xác về container `config-server`.
  - [ ] Cấu hình ánh xạ cổng Frontend trong compose production phải là `"80:8080"` (chạy không root cổng 8080).
- [ ] **GitHub Workflows Validation**:
  - [ ] Đảm bảo cơ chế tự động hủy luồng chạy cũ `concurrency` đã được kích hoạt ở đầu các file YAML workflow.
  - [ ] Kiểm tra xem các job CD (Deploy lên EC2) có chứa điều kiện bảo vệ `if: github.ref == 'refs/heads/main'` để tránh tự động chạy khi push lên nhánh test hay không.
  - [ ] Ghi lại danh sách các Secrets cần cấu hình trên GitHub Settings của Repository (bao gồm `EC2_HOST`, `EC2_USERNAME`, `EC2_SSH_KEY`, `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`).
