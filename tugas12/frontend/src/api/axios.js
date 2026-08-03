import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
});

// ===== REQUEST INTERCEPTOR =====
// Setiap kali request dikirim, interceptor ini otomatis mengambil token
// dari localStorage dan menempelkannya ke header Authorization.
// Ini yang membuat kita TIDAK perlu menulis header token di setiap
// pemanggilan API secara manual.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Log ini sengaja ditampilkan untuk keperluan screenshot dokumentasi
    console.log('[Axios Interceptor] Request ->', config.method?.toUpperCase(), config.url, '| Token attached:', !!token);
    return config;
  },
  (error) => Promise.reject(error),
);

// ===== RESPONSE INTERCEPTOR =====
// Jika server membalas dengan 401 (token invalid/expired), maka:
// 1. Token yang tersimpan dihapus
// 2. User otomatis diarahkan (redirect) kembali ke halaman login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.log('[Axios Interceptor] 401 Unauthorized -> menghapus token & redirect ke /login');
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export default api;
