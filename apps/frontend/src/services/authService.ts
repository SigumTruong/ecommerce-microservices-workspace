import apiClient, { ApiResponse, UserProfile } from './apiClient';

export interface LoginCredentials {
  email: string;
  password?: string;
}

export interface RegisterCredentials {
  email: string;
  password?: string;
  fullName: string;
  role?: string;
}

export interface LoginResponseData {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<ApiResponse<LoginResponseData>> => {
    // Standard mock credentials default password is 'password'
    const payload = {
      email: credentials.email,
      password: credentials.password || 'password',
    };
    const response = await apiClient.post<ApiResponse<LoginResponseData>>('/auth/login', payload);
    return response.data;
  },

  register: async (credentials: RegisterCredentials): Promise<ApiResponse<null>> => {
    const payload = {
      ...credentials,
      password: credentials.password || 'password',
      role: credentials.role || 'USER',
    };
    const response = await apiClient.post<ApiResponse<null>>('/auth/register', payload);
    return response.data;
  },

  getProfile: async (): Promise<ApiResponse<UserProfile>> => {
    const response = await apiClient.get<ApiResponse<UserProfile>>('/user-service/users/profile');
    return response.data;
  },
};
