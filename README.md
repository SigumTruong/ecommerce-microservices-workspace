# 🛒 Enterprise E-Commerce Microservices Workspace

![Java](https://img.shields.io/badge/Java-17-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-brightgreen.svg)
![Gradle](https://img.shields.io/badge/Gradle-Monorepo-02303A.svg)
![React](https://img.shields.io/badge/React-TypeScript-blue.svg)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg)
![AWS](https://img.shields.io/badge/AWS-EC2-FF9900.svg)

Dự án này là một hệ thống thương mại điện tử hoàn chỉnh được thiết kế theo kiến trúc **Microservices**, ứng dụng các luồng CI/CD hiện đại và triển khai container hóa trên nền tảng AWS. Dự án được xây dựng nhằm chứng minh năng lực thiết kế backend API chịu tải cao và tích hợp mượt mà với frontend React/TypeScript.

## 🌟 Tính năng nổi bật (Key Features)
- **Kiến trúc Microservices**: Tách biệt hoàn toàn các domain `User`, `Product`, và `Order`.
- **API Gateway & Service Discovery**: Giao tiếp nội bộ an toàn và định tuyến thông minh qua Spring Cloud Gateway & Netflix Eureka.
- **Monorepo Management**: Quản lý toàn bộ vòng đời ứng dụng (Frontend + Backend) và tối ưu hóa thời gian build bằng Gradle.
- **Automated CI/CD**: Pipeline GitHub Actions tự động build, test, đóng gói Docker Image và deploy không gián đoạn lên máy chủ AWS EC2.
- **Database Per Service**: Đảm bảo tính độc lập dữ liệu với PostgreSQL.

## 🏗️ Kiến trúc hệ thống (System Architecture)

*Mô tả luồng đi của dữ liệu: Client (React/TS) -> Nginx -> Spring Cloud Gateway (Port 8080) -> Phân luồng đến các Microservices nội bộ.*

- **Port 8080**: API Gateway (Entry point duy nhất)
- **Port 8761**: Eureka Discovery Server
- **Port 8081**: User Service (Xử lý JWT, Auth)
- **Port 8082**: Product Service (Quản lý kho hàng)
- **Port 8083**: Order Service (Xử lý giao dịch, gọi nội bộ đến Product & User)

## 🛠️ Công nghệ sử dụng (Tech Stack)

### Backend (Java API)
- **Ngôn ngữ & Framework**: Java 17, Spring Boot 3.x, Spring Cloud
- **Build Tool**: Gradle (Multi-project setup để tối ưu hiệu năng)
- **Database**: PostgreSQL, Spring Data JPA, Hibernate

### Frontend
- **Công nghệ**: ReactJS, TypeScript
- **State Management**: React Context API / Redux

### DevOps & Cloud
- **Containerization**: Docker, Docker Compose
- **CI/CD**: GitHub Actions (Áp dụng chiến lược "Build Outside, Run Inside")
- **Hosting**: AWS EC2 (Ubuntu)

## 🚀 Hướng dẫn khởi chạy cục bộ (Local Setup)

### Yêu cầu môi trường
- Java 17
- Docker & Docker Compose
- Node.js (cho Frontend)

### Các bước thực hiện

**1. Khởi chạy Database và Backend bằng Docker Compose**
\`\`\`bash
cd backend
# Cấp quyền chạy cho Gradle Wrapper
chmod +x gradlew
# Build tất cả các microservices thành file JAR
./gradlew clean build -x test
# Chạy toàn bộ hệ thống (DB + Services) ẩn dưới background
docker-compose up -d --build
\`\`\`

**2. Khởi chạy Frontend**
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`

*Truy cập API Gateway tại:* `http://localhost:8080`

## 🔄 Quy trình CI/CD & AWS Deployment

Hệ thống được thiết lập để tự động hóa hoàn toàn luồng deploy:
1. Developer push code lên nhánh `main`.
2. **GitHub Actions** trigger:
   - Setup JDK 17 & Gradle caching.
   - Run Unit Tests.
   - Build các Docker Images và push lên Docker Hub.
   - Gửi SSH command tới **AWS EC2 instance**.
3. AWS EC2 thực hiện `docker-compose pull` và khởi động lại container mới nhất (Giúp bảo toàn 100% RAM cho máy ảo Free Tier).

---
**Tác giả:** Sigum Truong
**Mục đích:** Đồ án báo cáo thực tập & Ứng tuyển vị trí Backend/Fullstack Developer.