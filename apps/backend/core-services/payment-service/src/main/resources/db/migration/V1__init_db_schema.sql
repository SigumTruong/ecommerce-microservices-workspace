-- V1__init_db_schema.sql
-- Create payments table for payment-service

CREATE TABLE payments (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(255) NOT NULL,
    amount NUMERIC(38,2) NOT NULL,
    status VARCHAR(255),
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
