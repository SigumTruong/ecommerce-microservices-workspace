import apiClient, { ApiResponse, Order, Payment } from './apiClient';

export interface CreateOrderDto {
  email: string;
  items: {
    productId: number;
    productName: string;
    price: number;
    quantity: number;
    imageUrl: string;
  }[];
  totalAmount: number;
  shippingAddress: string;
  phoneNumber: string;
}

export interface ProcessPaymentDto {
  orderNumber: string;
  amount: number;
  paymentMethod: string; // 'CREDIT_CARD' | 'COD'
  cardNumber?: string;
  cardHolderName?: string;
}

export const orderService = {
  createOrder: async (orderDto: CreateOrderDto): Promise<ApiResponse<Order>> => {
    const response = await apiClient.post<ApiResponse<Order>>('/order-service/orders', orderDto);
    return response.data;
  },

  processPayment: async (paymentDto: ProcessPaymentDto): Promise<ApiResponse<Payment>> => {
    const response = await apiClient.post<ApiResponse<Payment>>('/payment-service/payments', paymentDto);
    return response.data;
  },

  getPaymentStatus: async (orderNumber: string): Promise<ApiResponse<Payment>> => {
    const response = await apiClient.get<ApiResponse<Payment>>(`/payment-service/payments/order/${orderNumber}`);
    return response.data;
  },
};
