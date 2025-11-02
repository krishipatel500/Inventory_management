import axios from 'axios';


const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

// export const inventoryAPI = {
//   getDashboard: () => api.get('/dashboard'),
//   getCategories: () => api.get('/categories'),
//   createCategory: (data) => api.post('/categories', data),
//   deleteCategory: (id) => api.delete(`/categories/${id}`),
//   updateCategory: (id, data) => api.put(`/categories/${id}`, data),
//   getProducts: () => api.get('/products'),
//   createProduct: (data) => api.post("/products", data),
//   updateProduct: (id, data) => api.put(`/products/${id}`, data),
//   deleteProduct: (id) => api.delete(`/products/${id}`),
//   getPurchases: () => api.get('/purchases'),
//   createPurchase: (data) => api.post("/purchases", data),
//   deletePurchase: (id) => api.delete(`/purchases/${id}`),
//   getSales: (params = {}) => api.get('/sales', { params }), // supports ?range=today etc
//    createSale: (payload) => api.post('/sales', payload),
//   // optional: endpoint to update stock separately
//   updateStock: (payload) => api.post('/stock/update', payload),
//   getStocks: () => api.get('/stocks'),
// };



export const inventoryAPI = {
  getDashboard: () => api.get('/dashboard'),
  getCategories: () => api.get('/categories'),
  createCategory: (data) => api.post('/categories', data),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
  updateCategory: (id, data) => api.put(`/categories/${id}`, data), 

  getProducts: () => api.get('/products'),
  createProduct: (data) => api.post("/products", data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`),


  getPurchases: () => api.get('/purchases'),
  createPurchase: (data) => api.post("/purchases", data),
  deletePurchase: (id) => api.delete(`/purchases/${id}`), // 👈 ADD THIS

  getSales: (params = {}) => api.get('/sales', { params }),
  createSale: (payload) => api.post('/sales', payload),

  // ← use the details route if your backend defines /:id/details
  getSaleById: (id) => api.get(`/sales/${id}/details`),

  deleteSale: (id) => api.delete(`/sales/${id}`),



  updateStock: (payload) => api.post('/stock/update', payload),
  getStock: () => api.get("/stock"),







};



// export default api;
export default inventoryAPI;    
