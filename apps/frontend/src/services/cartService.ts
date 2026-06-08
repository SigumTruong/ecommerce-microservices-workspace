import apiClient, { ApiResponse, CartItem } from './apiClient';

export const cartService = {
  getCart: async (): Promise<ApiResponse<CartItem[]>> => {
    const response = await apiClient.get<ApiResponse<CartItem[]>>('/cart-service/cart');
    return response.data;
  },

  addToCart: async (item: CartItem): Promise<ApiResponse<CartItem[]>> => {
    const response = await apiClient.post<ApiResponse<CartItem[]>>('/cart-service/cart', item);
    return response.data;
  },

  clearCart: async (): Promise<ApiResponse<string>> => {
    const response = await apiClient.delete<ApiResponse<string>>('/cart-service/cart');
    return response.data;
  },
};
