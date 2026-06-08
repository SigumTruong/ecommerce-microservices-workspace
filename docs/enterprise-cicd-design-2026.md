# 🌐 Bản Thiết Kế Quy Trình CI/CD Monorepo Chuẩn Enterprise 2026

**Người thực hiện:** Antigravity (Google DeepMind Team)  
**Mục tiêu:** Phân tích thực trạng và đưa ra phương án giải quyết triệt để vấn đề tự động deploy lên EC2 liên tục trong giai đoạn Refactor code, thiết lập quy trình Git Flow an toàn và tối ưu hóa tài nguyên GitHub Actions.

---

## 🏛️ Phần I: Phân Tích Hệ Lụy Của Việc CD Tự Động Liên Tục

Trong giai đoạn tái cấu trúc (Refactor), việc cấu hình workflow tự động kích hoạt CD (Deploy) thẳng lên máy chủ EC2 mỗi khi gõ `git push` là một **lỗi thiết kế quy trình nghiêm trọng (Anti-pattern)**. Nó gây ra 3 vấn đề lớn:

1. **Đốt cháy tài nguyên Actions (GitHub Minutes)**:
   Mỗi lần bạn đẩy code (dù chỉ sửa lỗi chính tả nhỏ), GitHub Actions sẽ khởi chạy máy ảo, tải JDK, chạy compile Gradle và build Docker image. Chu trình này tốn khoảng 5 - 10 phút. Nếu push liên tục, bạn sẽ nhanh chóng vượt hạn mức 2.000 phút chạy miễn phí của GitHub.

2. **Gây gián đoạn dịch vụ & Sập Server ảo (EC2 Downtime)**:
   Mã nguồn trong quá trình refactor thường chưa hoàn thiện, có thể chưa test kỹ hoặc chưa biên dịch được. Nếu tự động deploy lên EC2, các container cũ đang chạy ổn định sẽ bị tắt đi để nhường chỗ cho container mới bị crash-loop (lỗi khởi động). Máy chủ EC2 sẽ liên tục bị sập và mất kiểm soát.

3. **Log lỗi ngập tràn (Pollution of Logs)**:
   Hệ thống liên tục báo đỏ (Fail) do thiếu các cấu hình Secrets hoặc code Java chưa hoàn chỉnh, làm mất dấu vết của các đợt build thành công thực tế, gây khó khăn cho việc chẩn đoán lỗi.

---

## 🛠️ Phần II: Phương Án Enterprise 2026 Giải Quyết Triệt Để

Chúng ta sẽ tái cấu trúc luồng chạy CI/CD dựa trên **3 góc độ tối ưu hóa** sau:

### Góc độ 1: Áp dụng Chiến lược Phân nhánh (Git Flow)
* **Nhánh `main` (Thánh địa Production)**: Chỉ chứa code đã kiểm thử hoàn tất 100%, sẵn sàng deploy. Không lập trình viên nào được phép commit trực tiếp lên nhánh này.
* **Nhánh `develop` (Môi trường Dev/Refactor)**: Nơi lập trình viên đẩy code lên liên tục hàng ngày để lưu trữ và chạy thử nghiệm.
* **Nhánh tính năng (`feature/*`, `bugfix/*`)**: Nhánh phụ để code từng chức năng riêng biệt.

---

### Góc độ 2: Tách bạch hoàn toàn CI (Kiểm thử) và CD (Triển khai)
Chúng ta sẽ chia nhỏ Workflow thành các giai đoạn độc lập:

```
[ Git Push / Pull Request ]
          │
          ▼
┌──────────────────────────────────────┐
│  Giai đoạn 1: CI (Tự động 100%)       │
│  - Chạy trên: main, develop, PRs     │
│  - Hành động: Compile & Unit Test    │
└──────────────────┬───────────────────┘
                   │
                   ▼ (Nếu CI thành công & Code Merge vào main)
┌──────────────────────────────────────┐
│  Giai đoạn 2: CD (Kiểm soát 2 chế độ)│
│  - Chế độ 1: Tự động khi merge main  │
│  - Chế độ 2: Ấn nút Deploy thủ công  │
│    (workflow_dispatch)               │
└──────────────────────────────────────┘
```

1. **CI (Continuous Integration - Tự động)**: 
   * Kích hoạt khi có `push` lên `main`, `develop` hoặc tạo Pull Request.
   * Chỉ chạy: Kiểm tra cú pháp, compile code Java (`./gradlew compileJava`), chạy kiểm thử (`./gradlew test`). **Tuyệt đối không build Docker image và không SSH lên EC2 ở bước này**.

2. **CD (Continuous Deployment - Kiểm soát chặt chẽ)**:
   * Chỉ được kích hoạt khi:
     * Lệnh merge code từ `develop` vào `main` chính thức được duyệt.
     * Hoặc DevOps/Lập trình viên chủ động bấm nút kích hoạt chạy bằng tay (**`workflow_dispatch`**) trên giao diện GitHub Actions để deploy lên EC2.

---

### Góc độ 3: Tối ưu hóa Monorepo (Concurrency & Path Filtering)
* **Concurrency Control (Chống lặp luồng chạy)**:
  Nếu bạn commit liên tục 3 phát trong vòng 1 phút, GitHub sẽ tự động **cancel (hủy bỏ)** các luồng chạy cũ đang xếp hàng và chỉ tập trung tài nguyên chạy bản commit mới nhất. Tiết kiệm tới **80%** số phút chạy vô nghĩa.
* **Path Filtering (Lọc đường dẫn)**:
  Chỉ khi có thay đổi trong thư mục `/apps/backend/` thì mới kích hoạt workflow của Backend, sửa code React ở `/apps/frontend/` chỉ kích hoạt workflow của Frontend.

---

## 📋 Phần III: Kịch Bản Sửa Đổi Cấu Hình Workflow Thực Tế

### 1. Thêm cờ `concurrency` vào đầu file YAML workflow:
```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true # Tự động hủy luồng cũ đang chạy nếu có commit mới
```

### 2. Thêm cờ kích hoạt bằng tay `workflow_dispatch`:
```yaml
on:
  push:
    branches: [ "main" ] # Chỉ CD tự động khi merge vào main
    paths:
      - 'apps/backend/**'
  pull_request:
    branches: [ "main", "develop" ] # Chỉ chạy CI (kiểm thử) khi tạo PR
  workflow_dispatch: # Cho phép bấm nút Deploy bằng tay trên giao diện GitHub
```

### 3. Tách biệt Job Deploy bằng điều kiện `if`:
```yaml
  deploy-to-ec2:
    name: Deploy to AWS EC2
    needs: [detect-changes, build-and-push]
    runs-on: ubuntu-latest
    # Chỉ deploy khi chạy trên nhánh main HOẶC kích hoạt bằng tay qua nút bấm
    if: github.ref == 'refs/heads/main' || github.event_name == 'workflow_dispatch'
```
