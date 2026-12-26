import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_BASE_URL } from './config';
import { refreshAfterSave } from './refreshWebsite';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // the server sleeps when it's quiet and can take most of a minute to wake up
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

const ADMIN_KEYS = ['adminToken', 'adminEmail', 'adminAuth', 'sessionToken'];
const RECYCLER_KEYS = [
  'recyclerToken',
  'recyclerSessionToken',
  'recyclerEmail',
  'recyclerId',
  'recyclerName',
  'recyclerCompany',
  'recyclerStatus',
  'recyclerAuth',
];

const isRecyclerPage = () => window.location.pathname.startsWith('/recycler');

// Someone can be signed in as an admin and as a recycler in one browser, so the page decides which sign-in is sent
api.interceptors.request.use((config) => {
  const adminToken = sessionStorage.getItem('adminToken');
  const recyclerToken = localStorage.getItem('recyclerToken');
  const token = isRecyclerPage() ? recyclerToken : adminToken || recyclerToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => {
    refreshAfterSave(response.config, response.data?.data);
    return response.data;
  },
  (error: AxiosError<any>) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED' || !error.response ? 'We couldn’t reach the server. Please try again in a moment.' : error.message);

    if (error.response?.status === 401) {
      const path = window.location.pathname;
      if (isRecyclerPage()) {
        RECYCLER_KEYS.forEach((key) => localStorage.removeItem(key));
        if (!/^\/recycler\/(login|verify)/.test(path)) window.location.href = '/recycler/login';
      } else {
        ADMIN_KEYS.forEach((key) => sessionStorage.removeItem(key));
        if (path.startsWith('/panel') && !/^\/panel\/(login|verify)/.test(path)) window.location.href = '/panel/login';
      }
    }

    return Promise.reject({ message, status: error.response?.status, data: error.response?.data });
  },
);

// ============================================
// CUSTOMER API ENDPOINTS
// ============================================

export const customerAPI = {
  // Devices
  devices: {
    getAll: (params?: { brand?: string; category?: string; search?: string; sortBy?: string; page?: number; limit?: number }) => 
      api.get('/customer/devices', { params }),
    
    getById: (id: string | number) => 
      api.get(`/customer/devices/${id}`),
    
    getBrands: () => 
      api.get('/customer/devices/brands'),
    
    getPopular: () => 
      api.get('/customer/devices/popular'),
  },

  // Orders
  orders: {
    create: (orderData: any) => 
      api.post('/customer/orders', orderData),

    sendEmailCode: (email: string) =>
      api.post('/customer/orders/email/send-code', { email }),

    verifyEmailCode: (email: string, code: string) =>
      api.post('/customer/orders/email/verify-code', { email, code }),
    
    getById: (id: string) => 
      api.get(`/customer/orders/${id}`),
    
    verifyOrder: (orderNumber: string, email: string) =>
      api.post('/customer/orders/verify', { orderNumber, email }),
    
    trackOrder: (orderNumber: string) =>
      api.get(`/customer/orders/track/${encodeURIComponent(orderNumber)}`),

    answerSent: (orderNumber: string, answer: 'yes' | 'no', trackingNumber?: string) =>
      api.post(`/customer/orders/track/${encodeURIComponent(orderNumber)}/sent`, { answer, trackingNumber }),
  },

  // Contact
  contact: {
    submit: (contactData: { 
      name: string; 
      email: string; 
      phone?: string; 
      subject?: string;
      message: string;
      category?: string;
    }) => 
      api.post('/customer/contact', contactData),
    
    getCategories: () =>
      api.get('/customer/contact/categories'),
    
    subscribeNewsletter: (email: string, name?: string) =>
      api.post('/customer/contact/newsletter', { email, name }),
  },

  // Reviews
  reviews: {
    getAll: (params?: { recyclerId?: string; rating?: number; page?: number; limit?: number }) => 
      api.get('/customer/reviews', { params }),
    
    submit: (reviewData: {
      orderNumber: string;
      email: string;
      rating: number;
      comment?: string;
    }) => 
      api.post('/customer/reviews', reviewData),
    
    checkEligibility: (orderNumber: string, email: string) =>
      api.post('/customer/reviews/check-eligibility', { orderNumber, email }),
  },

  // Blog
  blog: {
    getAll: (params?: { category?: string; limit?: number; page?: number }) => 
      api.get('/customer/blogs', { params }),
    
    getById: (id: string) => 
      api.get(`/customer/blogs/${id}`),
    
    getCategories: () => 
      api.get('/customer/blogs/categories'),
  },

  // FAQ
  faq: {
    getAll: (params?: { category?: string }) => 
      api.get('/customer/faqs', { params }),
    
    getCategories: () => 
      api.get('/customer/faqs/categories'),
  },
};

// ============================================
// ADMIN API ENDPOINTS
// ============================================

export const adminAPI = {
  // Auth
  auth: {
    login: (email: string) => 
      api.post('/auth/admin/send-otp', { email }),
    
    verifyOTP: (email: string, otp: string) => 
      api.post('/auth/admin/verify-otp', { email, otp }),
    
    resendOTP: (email: string) => 
      api.post('/auth/admin/send-otp', { email }),
    
    logout: () => 
      api.post('/auth/admin/logout'),
    
    getProfile: () => 
      api.get('/auth/admin/profile'),
  },

  // Devices
  devices: {
    getAll: (params?: any) => 
      api.get('/admin/devices', { params }),
    
    getById: (id: string) => 
      api.get(`/admin/devices/${id}`),
    
    create: (deviceData: any) => 
      api.post('/admin/devices', deviceData),
    
    update: (id: string, deviceData: any) => 
      api.put(`/admin/devices/${id}`, deviceData),
    
    delete: (id: string) => 
      api.delete(`/admin/devices/${id}`),
    
    bulkUpload: (devicesData: any[]) => 
      api.post('/admin/devices/bulk', { devices: devicesData }),
  },

  // Orders
  orders: {
    getAll: (params?: any) => 
      api.get('/admin/orders', { params }),
    
    getById: (id: string) => 
      api.get(`/admin/orders/${id}`),
    
    update: (id: string, changes: Record<string, unknown>) =>
      api.put(`/admin/orders/${id}`, changes),
    
    updateStatus: (id: string, status: string, notes?: string) => 
      api.put(`/admin/orders/${id}/status`, { status, notes }),
    
    assignRecycler: (orderId: string, recyclerId: string) => 
      api.put(`/admin/orders/${orderId}/assign-recycler`, { recyclerId }),
    
    delete: (id: string) => 
      api.delete(`/admin/orders/${id}`),
    
    bulkUpdate: (orderIds: string[], status: string) => 
      api.post('/admin/orders/bulk-update', { orderIds, status }),
  },

  // Recyclers
  recyclers: {
    getAll: (params?: any) => 
      api.get('/admin/recyclers', { params }),
    
    getById: (id: string) => 
      api.get(`/admin/recyclers/${id}`),
    
    create: (recyclerData: any) => 
      api.post('/admin/recyclers', recyclerData),
    
    update: (id: string, recyclerData: any) => 
      api.put(`/admin/recyclers/${id}`, recyclerData),
    
    saveOffer: (id: string, offer: unknown) => 
      api.put(`/admin/recyclers/${id}/offer`, offer),
    
    publishTerms: (id: string, sections: { heading: string; body: string }[]) => 
      api.put(`/admin/recyclers/${id}/terms`, { sections }),
    
    approve: (id: string, notes?: string) => 
      api.put(`/admin/recyclers/${id}/approve`, { notes }),
    
    reject: (id: string, reason: string) => 
      api.put(`/admin/recyclers/${id}/reject`, { reason }),
    
    suspend: (id: string, reason: string) => 
      api.patch(`/admin/recyclers/${id}/suspend`, { reason }),
    
    activate: (id: string, reason: string) => 
      api.patch(`/admin/recyclers/${id}/activate`, { reason }),
    
    updateStatus: (id: string, status: string) => 
      api.patch(`/admin/recyclers/${id}/status`, { status }),

    /** Its score on a public review site. Null removes it. */
    setRating: (id: string, rating: { source: string; average: number; count: number; url: string } | null) =>
      api.put(`/admin/recyclers/${id}/rating`, rating || {}),
    
    toggleActiveStatus: (id: string, isActive: boolean) => 
      api.patch(`/admin/recyclers/${id}/toggle-active`, { isActive }),
    
    delete: (id: string) => 
      api.delete(`/admin/recyclers/${id}`),
    
    getStats: (id: string) => 
      api.get(`/admin/recyclers/${id}/stats`),
  },

  // Recycler Applications
  recyclerApplications: {
    getAll: (params?: { status?: string; search?: string; page?: number; limit?: number }) => 
      api.get('/admin/recycler-applications', { params }),
    
    getById: (id: string) => 
      api.get(`/admin/recycler-applications/${id}`),
    
    approve: (id: string, notes?: string) => 
      api.patch(`/admin/recycler-applications/${id}/approve`, { notes }),
    
    reject: (id: string, reason: string) => 
      api.patch(`/admin/recycler-applications/${id}/reject`, { reason }),
    
    delete: (id: string) => 
      api.delete(`/admin/recycler-applications/${id}`),
    
    getStats: () => 
      api.get('/admin/recycler-applications/stats'),
  },

  // Customers
  customers: {
    getAll: (params?: { search?: string; sortBy?: string; page?: number; limit?: number }) => 
      api.get('/admin/customers', { params }),
    
    getById: (id: string) => 
      api.get(`/admin/customers/${id}`),
    
    getStats: () => 
      api.get('/admin/customers/stats'),
  },

  // Contact Submissions
  contacts: {
    getAll: (params?: { status?: string; search?: string; startDate?: string; endDate?: string; page?: number; limit?: number }) => 
      api.get('/admin/contacts', { params }),
    
    getById: (id: string) => 
      api.get(`/admin/contacts/${id}`),
    
    getStats: () => 
      api.get('/admin/contacts/stats'),
    
    reply: (id: string, message: string) => 
      api.post(`/admin/contacts/${id}/reply`, { message }),
    
    updateStatus: (id: string, status: string) => 
      api.put(`/admin/contacts/${id}/status`, { status }),
    
    markAsRead: (id: string) => 
      api.put(`/admin/contacts/${id}/mark-read`),
    
    delete: (id: string) => 
      api.delete(`/admin/contacts/${id}`),
    
    bulkDelete: (contactIds: string[]) => 
      api.post('/admin/contacts/bulk-delete', { contactIds }),
  },

  // Newsletter Subscriptions
  newsletters: {
    getAll: (params?: { status?: string; search?: string; startDate?: string; endDate?: string; page?: number; limit?: number }) => 
      api.get('/admin/newsletters', { params }),
    
    getStats: () => 
      api.get('/admin/newsletters/stats'),
    
    updateStatus: (id: string, status: string) => 
      api.patch(`/admin/newsletters/${id}/status`, { status }),
    
    delete: (id: string) => 
      api.delete(`/admin/newsletters/${id}`),
    
    bulkDelete: (newsletterIds: string[]) => 
      api.post('/admin/newsletters/bulk-delete', { newsletterIds }),
    
    export: (params?: { status?: string }) => 
      api.get('/admin/newsletters/export', { params, responseType: 'blob' }),
  },

  // Landing pages, and search details for the website's own pages
  pages: {
    list: (params?: { kind?: string; status?: string; search?: string }) =>
      api.get('/admin/pages', { params }),

    getById: (id: string) =>
      api.get(`/admin/pages/${id}`),

    create: (data: object) =>
      api.post('/admin/pages', data),

    update: (id: string, data: object) =>
      api.put(`/admin/pages/${id}`, data),

    remove: (id: string) =>
      api.delete(`/admin/pages/${id}`),

    getExisting: (path: string) =>
      api.get('/admin/pages/existing', { params: { path } }),

    saveExisting: (data: object) =>
      api.put('/admin/pages/existing', data),
  },

  // Content Management - Blogs
  blogs: {
    getAll: (params?: { status?: string; category?: string; search?: string; page?: number; limit?: number }) => 
      api.get('/admin/content/blogs', { params }),
    
    getById: (id: string) => 
      api.get(`/admin/content/blogs/${id}`),
    
    create: (data: any) => 
      api.post('/admin/content/blogs', data),
    
    update: (id: string, data: any) => 
      api.put(`/admin/content/blogs/${id}`, data),
    
    delete: (id: string) => 
      api.delete(`/admin/content/blogs/${id}`),
  },

  // Content Management - FAQs
  faqs: {
    getAll: (params?: { category?: string; search?: string }) => 
      api.get('/admin/content/faqs', { params }),
    
    getById: (id: string) => 
      api.get(`/admin/content/faqs/${id}`),
    
    create: (data: any) => 
      api.post('/admin/content/faqs', data),
    
    update: (id: string, data: any) => 
      api.put(`/admin/content/faqs/${id}`, data),
    
    delete: (id: string) => 
      api.delete(`/admin/content/faqs/${id}`),
    
    /** Every question's id, in the order they should appear. */
    reorder: (ids: string[]) => 
      api.put('/admin/content/faqs/reorder', { ids }),
  },

  // Dashboard Stats
  dashboard: {
    getStats: () => 
      api.get('/admin/dashboard/stats'),
    
    getRecentActivity: (params?: { limit?: number }) => 
      api.get('/admin/dashboard/recent-activity', { params }),
    
    getRevenueAnalytics: (params?: { period?: 'week' | 'month' | 'year' }) => 
      api.get('/admin/dashboard/revenue-analytics', { params }),
  },

  // Reviews
  reviews: {
    getAll: (params?: any) => 
      api.get('/admin/reviews', { params }),
    
    getStats: () => 
      api.get('/admin/reviews/stats'),
    
    approve: (id: string) => 
      api.patch(`/admin/reviews/${id}/approve`),
    
    reject: (id: string) => 
      api.patch(`/admin/reviews/${id}/reject`),
    
    delete: (id: string) => 
      api.delete(`/admin/reviews/${id}`),
  },

  // Metrics
  metrics: {
    getPlatform: (params?: { startDate?: string; endDate?: string }) => 
      api.get('/admin/metrics/platform', { params }),
    
    getRecyclers: (params?: { startDate?: string; endDate?: string; search?: string; status?: string }) => 
      api.get('/admin/metrics/recyclers', { params }),
    
    getOrderTrends: (params?: { period?: string }) => 
      api.get('/admin/metrics/orders/trends', { params }),
    
    getDevices: () => 
      api.get('/admin/metrics/devices'),
    
    getCustomers: () => 
      api.get('/admin/metrics/customers'),
    
    getRevenue: (params?: { startDate?: string; endDate?: string }) => 
      api.get('/admin/metrics/revenue', { params }),
    
    getOrderStats: (params?: { startDate?: string; endDate?: string }) => 
      api.get('/admin/metrics/orders', { params }),
  },

  // Monthly accounts
  accounts: {
    getMonths: () =>
      api.get('/admin/accounts'),

    getMonth: (month: string, recyclerId?: string) =>
      api.get(`/admin/accounts/${month}`, { params: { recyclerId } }),

    saveFees: (fees: { order: number; received: number; showToRecyclers: boolean }) =>
      api.put('/admin/accounts/fees', fees),
  },

  // What recyclers owe: charges, invoices and payments
  billing: {
    get: () => api.get('/admin/billing'),
    saveSettings: (settings: unknown) => api.put('/admin/billing/settings', settings),
    charges: (params: { month?: string; recyclerId?: string; queries?: 1 }) => api.get('/admin/billing/charges', { params }),
    waive: (id: string, reason: string) => api.post(`/admin/billing/charges/${id}/waive`, { reason }),
    restore: (id: string) => api.post(`/admin/billing/charges/${id}/restore`),
    decline: (id: string, answer: string) => api.post(`/admin/billing/charges/${id}/decline`, { answer }),
    issue: (month: string) => api.post('/admin/billing/invoices/issue', { month }),
    invoice: (id: string) => api.get(`/admin/billing/invoices/${id}`),
    recordPayment: (id: string, payment: { amount: number; paidAt: string; method: string; reference: string }) =>
      api.post(`/admin/billing/invoices/${id}/payments`, payment),
    removePayment: (id: string, paymentId: string) => api.delete(`/admin/billing/invoices/${id}/payments/${paymentId}`),
    void: (id: string, reason: string) => api.post(`/admin/billing/invoices/${id}/void`, { reason }),
    remind: (id: string) => api.post(`/admin/billing/invoices/${id}/remind`),
  },

  /** A recycler's promises to customers and its own terms */
  recyclerTerms: (id: string) => api.get(`/admin/recyclers/${id}/terms`),

  // The lists on the Utilities page. Each has its own address, for example "storage-options".
  utilities: {
    list: (name: UtilityList) =>
      api.get(`/admin/utilities/${name}`),

    create: (name: UtilityList, data: Record<string, unknown>) =>
      api.post(`/admin/utilities/${name}`, data),

    update: (name: UtilityList, id: string, data: Record<string, unknown>) =>
      api.put(`/admin/utilities/${name}/${id}`, data),

    remove: (name: UtilityList, id: string) =>
      api.delete(`/admin/utilities/${name}/${id}`),

    /** A brand can come with a logo file, so it is sent as a form. */
    saveBrand: (brand: FormData, id?: string) =>
      api.request({
        url: `/admin/utilities/brands${id ? `/${id}` : ''}`,
        method: id ? 'put' : 'post',
        data: brand,
        headers: { 'Content-Type': 'multipart/form-data' },
      }),

    uploadImage: (file: File, folder: 'devices' | 'blog' | 'pages' = 'devices') => {
      const formData = new FormData();
      formData.append('folder', folder);
      formData.append('image', file);
      return api.post('/admin/utilities/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
  },
};

export type UtilityList =
  | 'brands'
  | 'storage-options'
  | 'device-categories'
  | 'conditions'
  | 'blog-categories'
  | 'faq-categories'
  | 'order-statuses'
  | 'payment-statuses';

// ============================================
// RECYCLER API ENDPOINTS
// ============================================

export const recyclerAPI = {
  // Dashboard
  dashboard: {
    getStats: () => 
      api.get('/recycler/dashboard/stats'),
    
    getRecentOrders: (limit?: number) => 
      api.get('/recycler/dashboard/recent-orders', { params: { limit } }),
  },

  // Orders
  orders: {
    getAll: (params?: any) => 
      api.get('/recycler/orders', { params }),
    
    getById: (id: string) => 
      api.get(`/recycler/orders/${id}`),
    
    updateStatus: (id: string, status: string, notes?: string) => 
      api.patch(`/recycler/orders/${id}/status`, { status, notes }),
    
    bulkUpdate: (orderIds: string[], status: string) => 
      api.post('/recycler/orders/bulk-update', { orderIds, status }),
    
    getStats: () => 
      api.get('/recycler/orders/stats'),
    
    addNote: (id: string, note: string) => 
      api.post(`/recycler/orders/${id}/notes`, { note }),
    
    getOrderStatuses: () => 
      api.get('/recycler/orders/utilities/statuses'),
    
    getPaymentStatuses: () => 
      api.get('/recycler/orders/utilities/payment-statuses'),
  },

  // Profile
  profile: {
    get: () => 
      api.get('/recycler/profile'),
    
    /** The only thing a recycler can change by itself. */
    setTakingOrders: (isActive: boolean) => 
      api.put('/recycler/profile', { isActive }),
  },

  // Devices
  devices: {
    getAll: (params?: any) => 
      api.get('/recycler/devices', { params }),

    /** What the recycler buys and its prices. */
    getConfig: () =>
      api.get('/recycler/device-config'),

    saveConfig: (config: Record<string, unknown>) =>
      api.post('/recycler/device-config/batch-save', config),
  },

  // Monthly accounts
  accounts: {
    getMonths: () =>
      api.get('/recycler/accounts'),

    getMonth: (month: string) =>
      api.get(`/recycler/accounts/${month}`),
  },

  // What the recycler owes us
  billing: {
    get: () => api.get('/recycler/billing'),
    charges: (month: string) => api.get('/recycler/billing/charges', { params: { month } }),
    query: (id: string, reason: string) => api.post(`/recycler/billing/charges/${id}/query`, { reason }),
    invoice: (id: string) => api.get(`/recycler/billing/invoices/${id}`),
    saidPaid: (id: string, reference: string) => api.post(`/recycler/billing/invoices/${id}/paid`, { reference }),
  },

  // Promises to customers and the recycler's own terms
  terms: {
    get: () => api.get('/recycler/terms'),
  },

  // Reviews
  reviews: {
    getAll: (params?: any) => 
      api.get('/recycler/reviews', { params }),
    getStats: () => 
      api.get('/recycler/reviews/stats'),
    getRecent: (limit?: number) => 
      api.get('/recycler/reviews/recent', { params: { limit } }),
    getByRating: (rating: number, limit?: number) => 
      api.get(`/recycler/reviews/rating/${rating}`, { params: { limit } }),
    getRatingBreakdown: () => 
      api.get('/recycler/reviews/rating-breakdown'),
    respond: (id: string, response: string) => 
      api.post(`/recycler/reviews/${id}/respond`, { response }),
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

// Export the base axios instance for custom requests
export const faqAPI = {
  getAll: (params?: { category?: string }) => 
    api.get('/customer/faqs', { params }),
  
  getCategories: () => 
    api.get('/customer/faqs/categories'),
};

export const recyclerApplicationAPI = {
  submit: (applicationData: {
    name: string;
    email: string;
    phone: string;
    companyName: string;
    website?: string;
    businessDescription?: string;
  }) => 
    api.post('/customer/recycler-applications/apply', applicationData),
};

export default api;

// Backward compatibility exports using customerAPI structure
export const deviceAPI = {
  getAllDevices: (params?: { brand?: string; category?: string; search?: string; sortBy?: string; page?: number; limit?: number }) => 
    customerAPI.devices.getAll(params),
  
  getDeviceById: (id: string | number) => 
    customerAPI.devices.getById(id),
  
  getCategories: () => 
    api.get('/customer/devices/categories'),
  
  searchDevices: (query: string) => 
    customerAPI.devices.getAll({ search: query }),
  
  getDevicesByBrand: (brand: string) => 
    customerAPI.devices.getAll({ brand }),
  
  getDevicesByCategory: (category: string) => 
    customerAPI.devices.getAll({ category }),
};

export const brandAPI = {
  getAllBrands: () => 
    customerAPI.devices.getBrands(),
  
  getBrandById: (id: string) => 
    api.get(`/customer/devices/brands/${id}`),
};

export const pricingAPI = {
  getDevicePrices: (deviceId: string, storage?: string | null, condition?: string | null) => {
    const params: any = {};
    if (storage) params.storage = storage;
    if (condition) params.condition = condition;
    
    return api.get(`/customer/pricing/device/${deviceId}`, { params });
  },

  /** Every phone's prices in one go */
  getAllPrices: () => api.get('/customer/pricing'),

  /** A recycler's promises and its own terms */
  getRecyclerTerms: (recyclerId: string, version?: number) =>
    api.get(`/customer/recyclers/${recyclerId}/terms`, { params: version ? { version } : undefined }),
};

export const orderAPI = {
  createOrder: (orderData: any) => 
    customerAPI.orders.create(orderData),

  sendEmailCode: (email: string) =>
    customerAPI.orders.sendEmailCode(email),

  verifyEmailCode: (email: string, code: string) =>
    customerAPI.orders.verifyEmailCode(email, code),
  
  trackOrder: (orderNumber: string) => 
    api.get(`/customer/orders/${orderNumber}/track`),
  
  verifyOrder: (orderNumber: string, email: string) => 
    api.post('/customer/orders/verify', { orderNumber, email }),
  
  cancelOrder: (orderNumber: string, email: string, reason: string) => 
    api.put(`/customer/orders/${orderNumber}/cancel`, { email, reason }),
};

export const blogAPI = {
  getAll: (params?: { category?: string; limit?: number; page?: number }) => 
    api.get('/customer/blogs', { params }),
  
  getById: (slug: string) => 
    api.get(`/customer/blogs/${slug}`),
  
  getCategories: () => 
    api.get('/customer/blogs/categories'),
  
  getFeatured: (limit?: number) =>
    api.get('/customer/blogs/featured', { params: { limit } }),
  
  getRecent: (limit?: number) =>
    api.get('/customer/blogs/recent', { params: { limit } }),
};

export const counterOfferAPI = {
  create: (data: { orderId: string; amendedPrice: number; reason: string; images?: any[] }) =>
    api.post('/counter-offers', data),
  
  uploadImages: (files: File[]) => {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    return api.post('/counter-offers/upload-images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  getByToken: (token: string) =>
    api.get(`/counter-offers/token/${token}`),
  
  accept: (token: string, customerNotes?: string) =>
    api.post(`/counter-offers/${token}/accept`, { customerNotes }),
  
  decline: (token: string, customerNotes?: string) =>
    api.post(`/counter-offers/${token}/decline`, { customerNotes }),
  
  getByOrder: (orderId: string) =>
    api.get(`/counter-offers/order/${orderId}`),
};
