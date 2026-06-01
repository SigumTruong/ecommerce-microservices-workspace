import axios, { AxiosError } from 'axios';

// Lấy URL của API Gateway từ biến môi trường Vite (.env)
// Mặc định trỏ về Gateway nội bộ khi dev nếu chưa có env
const API_BASE_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8080/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // Timeout sau 10 giây
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- LOGIC FOR SILENT REFRESH TOKEN ---
// Biến cờ để đảm bảo chỉ có một request refresh token được gửi đi tại một thời điểm
let isRefreshing = false;
// Hàng đợi chứa các request bị lỗi 401 trong lúc đang refresh token
let failedQueue: { resolve: (value: unknown) => void; reject: (reason?: any) => void }[] = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// -------------------------------------------------------------
// REQUEST INTERCEPTOR
// Tự động đính kèm JWT Token vào Header của mọi request gửi đi
// -------------------------------------------------------------
apiClient.interceptors.request.use(
  (config) => {
    // Lấy token từ LocalStorage (hoặc bạn có thể lấy từ Redux/Zustand Store)
    const token = localStorage.getItem('accessToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// -------------------------------------------------------------
// RESPONSE INTERCEPTOR
// Xử lý lỗi tập trung từ Server trả về (VD: 401 Unauthorized)
// -------------------------------------------------------------
apiClient.interceptors.response.use(
  (response) => {
    // Có thể bóc tách response.data ngay tại đây để component gọn hơn
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    // Chỉ xử lý lỗi 401 và đảm bảo không phải là request refresh token bị lỗi
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Nếu đang có một request refresh token khác chạy, đưa request hiện tại vào hàng đợi
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            originalRequest.headers['Authorization'] = 'Bearer ' + token;
            return apiClient(originalRequest);
          })
          .catch(err => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true; // Đánh dấu là đã thử lại
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        console.error('🔴 No refresh token available. Logging out.');
        // Xử lý logout tại đây
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        // Gọi API để lấy accessToken mới
        const rs = await apiClient.post('/auth/refresh', {
          refreshToken: refreshToken,
        });

        const { accessToken: newAccessToken } = rs.data;
        localStorage.setItem('accessToken', newAccessToken);
        apiClient.defaults.headers.common['Authorization'] = 'Bearer ' + newAccessToken;
        originalRequest.headers['Authorization'] = 'Bearer ' + newAccessToken;

        // Thực thi lại các request trong hàng đợi với token mới
        processQueue(null, newAccessToken);

        // Thực thi lại request gốc đã bị lỗi
        return apiClient(originalRequest);
      } catch (_error) {
        // Nếu refresh token thất bại, reject tất cả request trong hàng đợi và logout
        processQueue(_error as Error, null);
        console.error('🔴 Token refresh failed. Logging out.', _error);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login'; // Chuyển hướng về trang login
        return Promise.reject(_error);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;