import { create } from 'zustand';
import { authService, LoginCredentials, RegisterCredentials } from '@services/authService';
import { UserProfile } from '@services/apiClient';

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (credentials: RegisterCredentials) => Promise<boolean>;
  logout: () => void;
  loadProfile: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Initialize state from localStorage if available
  const initialToken = localStorage.getItem('accessToken');
  const savedProfile = localStorage.getItem('mock_user_profile');
  const initialUser = savedProfile ? JSON.parse(savedProfile) as UserProfile : null;

  return {
    user: initialUser,
    token: initialToken,
    isAuthenticated: !!initialToken,
    loading: false,
    error: null,

    login: async (credentials) => {
      set({ loading: true, error: null });
      try {
        const response = await authService.login(credentials);
        if (response.success && response.data) {
          const { accessToken, user } = response.data;
          set({
            token: accessToken,
            user: user,
            isAuthenticated: true,
            loading: false,
            error: null,
          });
          return true;
        } else {
          set({ loading: false, error: response.message || 'Login failed' });
          return false;
        }
      } catch (err: any) {
        const errMsg = err.response?.data?.message || err.message || 'An error occurred during login';
        set({ loading: false, error: errMsg });
        return false;
      }
    },

    register: async (credentials) => {
      set({ loading: true, error: null });
      try {
        const response = await authService.register(credentials);
        set({ loading: false });
        return response.success;
      } catch (err: any) {
        const errMsg = err.response?.data?.message || err.message || 'An error occurred during registration';
        set({ loading: false, error: errMsg });
        return false;
      }
    },

    logout: () => {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('mock_user_profile');
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      });
    },

    loadProfile: async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) return;
      
      set({ loading: true });
      try {
        const response = await authService.getProfile();
        if (response.success && response.data) {
          set({
            user: response.data,
            isAuthenticated: true,
            loading: false,
          });
          localStorage.setItem('mock_user_profile', JSON.stringify(response.data));
        } else {
          set({ loading: false });
        }
      } catch (err) {
        console.error('Failed to load user profile from API', err);
        set({ loading: false });
      }
    },

    clearError: () => set({ error: null }),
  };
});
