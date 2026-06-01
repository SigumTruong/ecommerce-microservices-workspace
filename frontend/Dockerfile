# === Stage 1: Build React App ===
FROM node:20-alpine AS builder
WORKDIR /app

# Tận dụng cache của Docker cho node_modules
COPY package*.json ./
RUN npm ci

# Copy toàn bộ code frontend và build ra file tĩnh (dist/)
COPY . .
RUN npm run build

# === Stage 2: Serve Web bằng Nginx (Bảo mật không root) ===
FROM nginx:1.25-alpine

WORKDIR /usr/share/nginx/html

# Xóa các file tĩnh mặc định
RUN rm -rf ./*

# Copy code tĩnh từ Stage 1 sang thư mục root của Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Ghi đè cấu hình Nginx mặc định
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Cấp quyền sở hữu thư mục tĩnh và các file log/cache cho user 'nginx' có sẵn
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d

# Nginx yêu cầu ghi file PID khi chạy, chúng ta cấp quyền file PID cho user 'nginx'
RUN touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid

# Chuyển sang thực thi ứng dụng bằng user 'nginx' (không có quyền root)
USER nginx

# Dùng cổng 8080 (vì non-root user không có quyền bind cổng hệ thống < 1024 như cổng 80)
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
