import axios, { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';

// Interfaces for API structures
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  imageUrl: string;
}

export interface CartItem {
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id?: number;
  orderNumber: string;
  email: string;
  items: CartItem[];
  totalAmount: number;
  shippingAddress: string;
  phoneNumber: string;
  status: string;
  createdAt?: string;
}

export interface Payment {
  id?: number;
  orderNumber: string;
  amount: number;
  paymentMethod: string;
  status: string;
  transactionId?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8080/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: { 
  resolve: (value: string | null) => void; 
  reject: (reason: Error | null) => void; 
}[] = [];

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
// REQUEST INTERCEPTOR: Attach Authorization Token
// -------------------------------------------------------------
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('accessToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// -------------------------------------------------------------
// MOCK DATA STORAGE (Fallback client-side database)
// -------------------------------------------------------------
const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "MacBook Pro M3 Max",
    description: "Apple M3 Max chip with 16‑core CPU and 40‑core GPU, 48GB unified memory, 1TB SSD storage, 16-inch Liquid Retina XDR display.",
    price: 3499.00,
    stock: 12,
    category: "Tech",
    imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "iPhone 15 Pro Max",
    description: "Titanium design, A17 Pro chip, powerful 48MP main camera system with 5x Telephoto, Action button, USB-C compatibility.",
    price: 1199.00,
    stock: 25,
    category: "Tech",
    imageUrl: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Mechanical Ergonomic Keyboard",
    description: "Split keyboard layout with Gateron Brown tactile switches, RGB hot-swappable keys, and custom wooden wrist rest.",
    price: 189.00,
    stock: 40,
    category: "Peripherals",
    imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "Noise-Cancelling Headphones S1",
    description: "Premium over-ear headphones with hybrid active noise cancellation, high-res audio drivers, and 45 hours of battery life.",
    price: 299.99,
    stock: 18,
    category: "Audio",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    name: "Minimalist Leather Backpack",
    description: "Water-resistant top-grain leather pack with dedicated 16-inch laptop pocket, hidden passport slot, and luggage strap.",
    price: 145.00,
    stock: 8,
    category: "Apparel",
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    name: "UltraWide Curved Gaming Monitor",
    description: "34-inch 1440p curved panel, 144Hz refresh rate, HDR400, 1ms response time, compatible with AMD FreeSync and G-Sync.",
    price: 499.00,
    stock: 15,
    category: "Tech",
    imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80"
  }
];

// Initialize localStorage databases if not present
if (!localStorage.getItem('db_products')) {
  localStorage.setItem('db_products', JSON.stringify(INITIAL_PRODUCTS));
}
if (!localStorage.getItem('db_cart')) {
  localStorage.setItem('db_cart', JSON.stringify([]));
}
if (!localStorage.getItem('db_orders')) {
  localStorage.setItem('db_orders', JSON.stringify([]));
}
if (!localStorage.getItem('db_payments')) {
  localStorage.setItem('db_payments', JSON.stringify([]));
}

// Helper to get local DB content
const getLocalDb = <T>(key: string): T => {
  return JSON.parse(localStorage.getItem(key) || '[]') as T;
};

// Helper to set local DB content
const setLocalDb = <T>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// -------------------------------------------------------------
// CLIENT-SIDE MOCK HANDLER
// Intercepts requests that will fail (like Auth endpoints) or fallback on errors
// -------------------------------------------------------------
const handleMockRequest = (url: string, method: string, data: any): Promise<any> => {
  console.log(`[MOCK API CLIENT] Intercepted: ${method.toUpperCase()} ${url}`, data);
  
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // 1. Authentication
      if (url.includes('/auth/login')) {
        const { email, password } = data || {};
        if (password === 'password') {
          const role = email.includes('admin') ? 'ADMIN' : 'USER';
          const name = email.includes('admin') ? 'Sigum Truong' : 'John Doe';
          localStorage.setItem('accessToken', `mock-access-token-${email}`);
          localStorage.setItem('refreshToken', `mock-refresh-token-${email}`);
          
          const profile: UserProfile = {
            id: email.includes('admin') ? 99 : 100,
            email,
            fullName: name,
            role
          };
          localStorage.setItem('mock_user_profile', JSON.stringify(profile));
          
          resolve({
            status: 200,
            data: {
              success: true,
              message: "Login successful (Mock Mode)",
              data: {
                accessToken: `mock-access-token-${email}`,
                refreshToken: `mock-refresh-token-${email}`,
                user: profile
              }
            }
          });
        } else {
          reject({
            response: {
              status: 400,
              data: { success: false, message: "Invalid email or password (Mock Mode)" }
            }
          });
        }
        return;
      }

      if (url.includes('/auth/register')) {
        resolve({
          status: 200,
          data: {
            success: true,
            message: "Registration successful (Mock Mode)! Please login.",
            data: null
          }
        });
        return;
      }

      if (url.includes('/auth/refresh')) {
        const mockAccessToken = `mock-access-token-refreshed-${Date.now()}`;
        localStorage.setItem('accessToken', mockAccessToken);
        resolve({
          status: 200,
          data: {
            success: true,
            message: "Token refreshed (Mock Mode)",
            data: { accessToken: mockAccessToken }
          }
        });
        return;
      }

      // 2. User Profile
      if (url.includes('/user-service/users/profile')) {
        const profileStr = localStorage.getItem('mock_user_profile');
        if (profileStr) {
          resolve({
            status: 200,
            data: {
              success: true,
              message: "Mock Profile retrieved successfully!",
              data: JSON.parse(profileStr)
            }
          });
        } else {
          reject({
            response: {
              status: 401,
              data: { success: false, message: "Unauthorized profile request" }
            }
          });
        }
        return;
      }

      // 3. Products
      if (url.includes('/product-service/products')) {
        const products = getLocalDb<Product[]>('db_products');
        
        // Detailed GET check: `/product-service/products/{id}`
        const matches = url.match(/\/product-service\/products\/(\d+)/);
        if (matches) {
          const id = parseInt(matches[1]);
          const found = products.find(p => p.id === id);
          if (found) {
            resolve({
              status: 200,
              data: { success: true, message: "Product found", data: found }
            });
          } else {
            reject({
              response: { status: 404, data: { success: false, message: "Product not found" } }
            });
          }
          return;
        }

        // Post request to add product
        if (method.toLowerCase() === 'post') {
          const newProduct: Product = {
            ...data,
            id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
            stock: data.stock || 10,
            imageUrl: data.imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80"
          };
          products.push(newProduct);
          setLocalDb('db_products', products);
          resolve({
            status: 200,
            data: { success: true, message: "Product created (Mock Mode)", data: newProduct }
          });
          return;
        }

        // Default list products
        resolve({
          status: 200,
          data: { success: true, message: "Products retrieved", data: products }
        });
        return;
      }

      // 4. Cart
      if (url.includes('/cart-service/cart')) {
        let cartItems = getLocalDb<CartItem[]>('db_cart');
        
        if (method.toLowerCase() === 'post') {
          const item = data as CartItem;
          const existing = cartItems.find(i => i.productId === item.productId);
          if (existing) {
            existing.quantity += item.quantity;
            if (existing.quantity <= 0) {
              cartItems = cartItems.filter(i => i.productId !== item.productId);
            }
          } else if (item.quantity > 0) {
            cartItems.push(item);
          }
          setLocalDb('db_cart', cartItems);
          resolve({
            status: 200,
            data: { success: true, message: "Cart updated", data: cartItems }
          });
          return;
        }

        if (method.toLowerCase() === 'delete') {
          setLocalDb('db_cart', []);
          resolve({
            status: 200,
            data: { success: true, message: "Cart cleared", data: "Cart is now empty" }
          });
          return;
        }

        resolve({
          status: 200,
          data: { success: true, message: "Cart retrieved", data: cartItems }
        });
        return;
      }

      // 5. Orders
      if (url.includes('/order-service/orders')) {
        if (method.toLowerCase() === 'post') {
          const orders = getLocalDb<Order[]>('db_orders');
          const orderNum = 'ORD-' + Math.floor(Math.random() * 900000 + 100000);
          const newOrder: Order = {
            ...data,
            id: orders.length + 1,
            orderNumber: orderNum,
            status: 'PENDING',
            createdAt: new Date().toISOString()
          };
          orders.push(newOrder);
          setLocalDb('db_orders', orders);
          resolve({
            status: 200,
            data: { success: true, message: "Order placed successfully (Mock Mode)", data: newOrder }
          });
          return;
        }
      }

      // 6. Payments
      if (url.includes('/payment-service/payments')) {
        const payments = getLocalDb<Payment[]>('db_payments');
        
        const statusMatches = url.match(/\/payment-service\/payments\/order\/(ORD-\d+)/);
        if (statusMatches) {
          const orderNum = statusMatches[1];
          const foundPayment = payments.find(p => p.orderNumber === orderNum);
          if (foundPayment) {
            resolve({
              status: 200,
              data: { success: true, message: "Payment status found", data: foundPayment }
            });
          } else {
            resolve({
              status: 200,
              data: {
                success: true,
                message: "No payment found",
                data: { orderNumber: orderNum, amount: 0, paymentMethod: 'N/A', status: 'UNPAID' }
              }
            });
          }
          return;
        }

        if (method.toLowerCase() === 'post') {
          const newPayment: Payment = {
            ...data,
            id: payments.length + 1,
            status: 'COMPLETED',
            transactionId: 'TXN-' + Math.floor(Math.random() * 90000000 + 10000000)
          };
          payments.push(newPayment);
          setLocalDb('db_payments', payments);
          
          // Update Order Status to PAID in mock DB
          const orders = getLocalDb<Order[]>('db_orders');
          const targetOrder = orders.find(o => o.orderNumber === data.orderNumber);
          if (targetOrder) {
            targetOrder.status = 'PAID';
            setLocalDb('db_orders', orders);
          }

          resolve({
            status: 200,
            data: { success: true, message: "Payment processed successfully (Mock Mode)", data: newPayment }
          });
          return;
        }
      }

      // General fallback
      reject({
        response: { status: 404, data: { success: false, message: "Mock endpoint not defined" } }
      });
    }, 400); // Add a small latency to simulate actual network calls
  });
};

// -------------------------------------------------------------
// RESPONSE INTERCEPTOR: Handle Token Refresh & Silent Errors Fallback
// -------------------------------------------------------------
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any;
    
    // Auth endpoints (/auth/**) don't exist in Spring Boot. Intercept them immediately.
    const isAuthRoute = originalRequest && (
      originalRequest.url.includes('/auth/login') ||
      originalRequest.url.includes('/auth/register') ||
      originalRequest.url.includes('/auth/refresh')
    );

    if (isAuthRoute || error.code === 'ERR_NETWORK' || error.response?.status === 404) {
      console.warn(`[API CLIENT] Falling back to Mock Handler for path: ${originalRequest.url}`);
      try {
        const mockRes = await handleMockRequest(originalRequest.url, originalRequest.method, originalRequest.data);
        return mockRes as AxiosResponse;
      } catch (mockErr) {
        return Promise.reject(mockErr);
      }
    }

    // Standard 401 Silent Refresh logic (for running backend)
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise<string | null>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = 'Bearer ' + token;
            }
            return apiClient(originalRequest);
          })
          .catch(err => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        console.error('No refresh token available. Logging out.');
        isRefreshing = false;
        // Clean session
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('mock_user_profile');
        return Promise.reject(error);
      }

      try {
        // Run refresh token request
        const rs = await apiClient.post('/auth/refresh', { refreshToken });
        const newAccessToken = rs.data.data.accessToken;
        
        localStorage.setItem('accessToken', newAccessToken);
        apiClient.defaults.headers.common['Authorization'] = 'Bearer ' + newAccessToken;
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = 'Bearer ' + newAccessToken;
        }

        processQueue(null, newAccessToken);
        return apiClient(originalRequest);
      } catch (_error) {
        processQueue(_error as Error, null);
        console.error('Token refresh failed. Redirecting to login.', _error);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('mock_user_profile');
        
        // Direct browser redirect to login
        window.location.href = '/login';
        return Promise.reject(_error);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;