import apiClient, { ApiResponse, Product } from './apiClient';

export interface CreateProductDto {
  name: string;
  description: string;
  price: number;
  category: string;
  stock?: number;
  imageUrl?: string;
}

export const productService = {
  getAllProducts: async (): Promise<ApiResponse<Product[]>> => {
    const response = await apiClient.get<ApiResponse<Product[]>>('/product-service/products');
    return response.data;
  },

  getProductById: async (id: number): Promise<ApiResponse<Product>> => {
    const response = await apiClient.get<ApiResponse<Product>>(`/product-service/products/${id}`);
    return response.data;
  },

  createProduct: async (productDto: CreateProductDto): Promise<ApiResponse<Product>> => {
    const response = await apiClient.post<ApiResponse<Product>>('/product-service/products', productDto);
    return response.data;
  },
};
