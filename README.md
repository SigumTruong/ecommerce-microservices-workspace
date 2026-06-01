# 🛒 Enterprise E-Commerce Microservices Workspace

![Java](https://img.shields.io/badge/Java-21-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-brightgreen.svg)
![Gradle](https://img.shields.io/badge/Gradle-Monorepo-02303A.svg)
![React](https://img.shields.io/badge/React-TypeScript-blue.svg)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg)
![AWS](https://img.shields.io/badge/AWS-EC2-FF9900.svg)

Dự án này là một hệ thống thương mại điện tử hoàn chỉnh, được thiết kế theo kiến trúc **Microservices** với **Spring Cloud** (API Gateway + Eureka Service Discovery) và **Gradle Monorepo**. Hệ thống được **container hóa bằng Docker**, triển khai trên **AWS EC2** và có **CI/CD tự động qua GitHub Actions**.

Dự án được xây dựng để chứng minh năng lực:
- Thiết kế **backend API chịu tải** theo kiến trúc microservices.  
- Tích hợp **mượt** với frontend **React/TypeScript**.  
- Triển khai trên **cloud (AWS EC2)** với **DevOps pipeline**.  

---

## 🌟 Tính năng nổi bật (Key Features)

- **Kiến trúc Microservices**:  
  Tách biệt rõ ràng các domain `User`, `Product`, `Order`.  
- **API Gateway & Service Discovery**:  
  Giao tiếp nội bộ an toàn, định tuyến thông minh qua **Spring Cloud Gateway** và **Netflix Eureka**.  
- **Monorepo Management (Backend)**:  
  Toàn bộ backend được quản lý trong **1 Gradle monorepo** (multi‑project), tối ưu thời gian build và dependency management.  
- **Automated CI/CD**:  
  Pipeline **GitHub Actions** tự động:  
  - Build, test  
  - Tạo Docker image  
  - Deploy lên **AWS EC2** (no downtime, container replace).  
- **Database Per Service**:  
  Mỗi microservice có **PostgreSQL** riêng (hoặc schema riêng), đảm bảo **isolation dữ liệu**.  

## 🏗️ Kiến trúc hệ thống (System Architecture)

*Mô tả luồng đi của dữ liệu: Client (React/TS) -> Nginx -> Spring Cloud Gateway (Port 8080) -> Phân luồng đến các Microservices nội bộ.*

- **nginx proxy**: optional reverse proxy / HTTPS redirect
- **Port 8080**: API Gateway (Entry point duy nhất)
- **Port 8761**: Eureka Discovery Server
- **Port 8081**: User Service (Xử lý JWT, Auth)
- **Port 8082**: Product Service (Quản lý kho hàng)
- **Port 8083**: Order Service (Xử lý giao dịch, gọi nội bộ đến Product & User)


- **Eureka Discovery Server**: `http://localhost:8761` (đăng ký/registrar microservices).  
- **API Gateway**: `http://localhost:8080` (entry point duy nhất, routing + JWT auth).  
- **User Service**: `http://localhost:8081` (JWT, authentication, user profile).  
- **Product Service**: `http://localhost:8082` (quản lý kho hàng, danh mục, search đơn giản).  
- **Order Service**: `http://localhost:8083` (xử lý giao dịch, gọi nội bộ đến `User` và `Product` qua REST).  

---

## 🛠️ Công nghệ sử dụng (Tech Stack)

### Backend (Java API)

- **Ngôn ngữ & Framework**:
  - **Java 21**
  - **Spring Boot 3.2.x**
  - **Spring Cloud** (Gateway, Eureka)
- **Build Tool**:
  - **Gradle** (multi‑project monorepo)  
- **Database**:
  - **PostgreSQL** (1 DB instance, mỗi service dùng **schema riêng**)  
  - **Spring Data JPA + Hibernate**

### Frontend

- **Công nghệ**:
  - ReactJS + TypeScript  
- **State Management**:
  - React Context API / Redux (nếu bạn dùng redux)

### DevOps & Cloud

- **Containerization**:
  - Docker, Docker Compose  
- **CI/CD**:
  - **GitHub Actions** (build test → build image → deploy EC2)  
- **Hosting**:
  - **AWS EC2** (Ubuntu, Docker + Docker Compose)  
- **Network**:
  - **Security Group** (mở 80, 443, 8080, ...) → bạn dùng **EC2 + Security Group** là đúng.  

---

## 🚀 Hướng dẫn khởi chạy cục bộ (Local Setup)

### Yêu cầu môi trường

- **Java 21**  
- **Docker & Docker Compose**  
- **Node.js** (cho frontend React)  

### Các bước thực hiện

#### 1. Khởi chạy Database và Backend bằng Docker Compose

```bash
cd backend

# Cấp quyền chạy Gradle Wrapper
chmod +x gradlew

# Build tất cả các microservices thành JAR
./gradlew clean build -x test

# Chạy toàn bộ hệ thống (RDBMS, microservices) dưới Docker Compose
docker-compose up -d --build
```

#### 2. Khởi chạy Frontend

```bash
cd frontend
npm install
npm run dev
```

- Truy cập frontend tại: `http://localhost:3000` (hoặc port vite config).  
- **Backend API gateway**: `http://localhost:8080`  

---

## 🔄 Quy trình CI/CD & AWS Deployment (EC2 + Security Group)

### Pipeline GitHub Actions

1. Developer **push** code lên nhánh `main`.  
2. **GitHub Actions** trigger:
   - Setup **JDK 21** + **Gradle caching**.  
   - Run **unit tests**.  
   - Build **JAR** + **Docker images** của từng service.  
   - Push **Docker images** lên Docker Hub / AWS ECR.  
   - SSH tới **EC2 instance** (đã cấu hình SSH key + Security Group).  
3. Trên **EC2**:
   - `docker-compose pull` (hoặc `docker-compose up -d --build` nếu dùng local registry).  
   - Docker container cũ được **reload/recreate**, **downtime cực nhỏ** (phù hợp cho máy ảo Free Tier).  

### Luồng khi chạy trên AWS EC2

- **EC2**: Ubuntu, Docker + Docker Compose, script khởi động microservices qua `docker-compose`.  
- **Security Group**:  
  - Mở **HTTP** (80), **HTTPS** (443), **SSH** (22), **8080** (API Gateway).  
- **Domain + HTTPS** (nếu bạn dùng Route 53 + ACM).  
- **RDS** (PostgreSQL t2.micro – Free Tier).  

---

## 📚 Mục đích / Purpose

- Dự án này nhằm:
  - Chứng minh năng lực **backend Java cloud (microservices) + DevOps**.  
  - Chuẩn bị **CV impress** cho vị trí **Backend/Fullstack Developer** (FPT hoặc công ty quốc tế).  
  - Cung cấp **một sản phẩm e‑commerce microservices** thực tế, có **deploy trên AWS EC2** + **CI/CD**.  

**Tác giả**: Sigum Truong  
**Mục đích**: Đồ án báo cáo thực tập & Ứng tuyển vị trí Backend/Fullstack Developer.  
**Repo này dùng Gradle Monorepo + Spring Cloud Gateway + Netflix Eureka + AWS EC2.**