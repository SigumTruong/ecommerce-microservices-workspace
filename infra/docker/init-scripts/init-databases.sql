-- Script khởi tạo nhiều cơ sở dữ liệu độc lập cho các microservices
-- Được mount vào container PostgreSQL ở lần chạy đầu tiên

CREATE DATABASE user_db;
CREATE DATABASE product_db;
CREATE DATABASE order_db;
CREATE DATABASE payment_db;
