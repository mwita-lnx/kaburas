const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiClient {
  private baseURL: string;

  constructor() {
    this.baseURL = API_URL;
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('access_token');
    }
    return null;
  }

  setToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', token);
    }
  }

  clearToken() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
    }
  }

  async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers: this.getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          error: data.error || 'An error occurred',
          message: data.message,
        };
      }

      return { data };
    } catch (error) {
      return {
        error: 'Network error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Auth endpoints
  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone: string;
    business: {
      name: string;
      type: string;
      location?: string;
    };
  }) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getCurrentUser() {
    return this.request('/auth/me', {
      method: 'GET',
    });
  }

  // Module management endpoints
  async getModules() {
    return this.request('/auth/modules', {
      method: 'GET',
    });
  }

  async addModule(moduleId: string) {
    return this.request('/auth/modules/add', {
      method: 'POST',
      body: JSON.stringify({ module: moduleId }),
    });
  }

  async removeModule(moduleId: string) {
    return this.request('/auth/modules/remove', {
      method: 'POST',
      body: JSON.stringify({ module: moduleId }),
    });
  }

  // Wrapped reports endpoints
  async getWrappedReports() {
    return this.request('/wrapped/reports', {
      method: 'GET',
    });
  }

  async generateWrappedReport(year: number) {
    return this.request('/wrapped/generate', {
      method: 'POST',
      body: JSON.stringify({ year }),
    });
  }

  async getWrappedReportByYear(year: number) {
    return this.request(`/wrapped/reports/${year}`, {
      method: 'GET',
    });
  }

  // ============================================
  // DAIRY MODULE ENDPOINTS
  // ============================================

  // Cow Management
  async getDairyCows() {
    return this.request('/dairy/cows', {
      method: 'GET',
    });
  }

  async addDairyCow(cowData: any) {
    return this.request('/dairy/cows', {
      method: 'POST',
      body: JSON.stringify(cowData),
    });
  }

  async updateDairyCow(cowId: string, cowData: any) {
    return this.request(`/dairy/cows/${cowId}`, {
      method: 'PUT',
      body: JSON.stringify(cowData),
    });
  }

  // Production Tracking
  async getDairyProduction(days: number = 7) {
    return this.request(`/dairy/production?days=${days}`, {
      method: 'GET',
    });
  }

  async recordDairyProduction(productionData: any) {
    return this.request('/dairy/production', {
      method: 'POST',
      body: JSON.stringify(productionData),
    });
  }

  async updateDairyProduction(productionId: string, productionData: any) {
    return this.request(`/dairy/production/${productionId}`, {
      method: 'PUT',
      body: JSON.stringify(productionData),
    });
  }

  // Analytics
  async getDairyAnalytics(days: number = 30) {
    return this.request(`/dairy/analytics?days=${days}`, {
      method: 'GET',
    });
  }

  async getDairyDashboard() {
    return this.request('/dairy/dashboard', {
      method: 'GET',
    });
  }

  // ============================================
  // RETAIL MODULE ENDPOINTS
  // ============================================

  // Inventory Management
  async getRetailInventory() {
    return this.request('/retail/inventory', {
      method: 'GET',
    });
  }

  async addRetailProduct(productData: any) {
    return this.request('/retail/inventory', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  async updateRetailProduct(productId: string, productData: any) {
    return this.request(`/retail/inventory/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  // Sales Management
  async getRetailSales(days: number = 7) {
    return this.request(`/retail/sales?days=${days}`, {
      method: 'GET',
    });
  }

  async recordRetailSale(saleData: any) {
    return this.request('/retail/sales', {
      method: 'POST',
      body: JSON.stringify(saleData),
    });
  }

  // Customer Management
  async getRetailCustomers() {
    return this.request('/retail/customers', {
      method: 'GET',
    });
  }

  async addRetailCustomer(customerData: any) {
    return this.request('/retail/customers', {
      method: 'POST',
      body: JSON.stringify(customerData),
    });
  }

  async recordRetailPayment(customerId: string, paymentData: any) {
    return this.request(`/retail/customers/${customerId}/payment`, {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  }

  // Analytics
  async getRetailAnalytics(days: number = 30) {
    return this.request(`/retail/analytics?days=${days}`, {
      method: 'GET',
    });
  }

  async getRetailDashboard() {
    return this.request('/retail/dashboard', {
      method: 'GET',
    });
  }

  // ============================================
  // MAMA MBOGA MODULE ENDPOINTS
  // ============================================

  // Purchase Management
  async getMbogaPurchases(days: number = 7) {
    return this.request(`/mboga/purchases?days=${days}`, {
      method: 'GET',
    });
  }

  async recordMbogaPurchase(purchaseData: any) {
    return this.request('/mboga/purchases', {
      method: 'POST',
      body: JSON.stringify(purchaseData),
    });
  }

  async updateMbogaPurchase(purchaseId: string, purchaseData: any) {
    return this.request(`/mboga/purchases/${purchaseId}`, {
      method: 'PUT',
      body: JSON.stringify(purchaseData),
    });
  }

  // Sales Management
  async getMbogaSales(days: number = 7) {
    return this.request(`/mboga/sales?days=${days}`, {
      method: 'GET',
    });
  }

  async recordMbogaSale(saleData: any) {
    return this.request('/mboga/sales', {
      method: 'POST',
      body: JSON.stringify(saleData),
    });
  }

  // Wastage Tracking
  async getMbogaWastage(days: number = 7) {
    return this.request(`/mboga/wastage?days=${days}`, {
      method: 'GET',
    });
  }

  async recordMbogaWastage(wastageData: any) {
    return this.request('/mboga/wastage', {
      method: 'POST',
      body: JSON.stringify(wastageData),
    });
  }

  // Inventory & Analytics
  async getMbogaInventory() {
    return this.request('/mboga/inventory', {
      method: 'GET',
    });
  }

  async getMbogaAnalytics(days: number = 30) {
    return this.request(`/mboga/analytics?days=${days}`, {
      method: 'GET',
    });
  }

  async getMbogaDashboard() {
    return this.request('/mboga/dashboard', {
      method: 'GET',
    });
  }

  // ============================================
  // SALON MODULE ENDPOINTS
  // ============================================

  // Service Management
  async getSalonServices() {
    return this.request('/salon/services', {
      method: 'GET',
    });
  }

  async addSalonService(serviceData: any) {
    return this.request('/salon/services', {
      method: 'POST',
      body: JSON.stringify(serviceData),
    });
  }

  async updateSalonService(serviceId: string, serviceData: any) {
    return this.request(`/salon/services/${serviceId}`, {
      method: 'PUT',
      body: JSON.stringify(serviceData),
    });
  }

  // Appointment Management
  async getSalonAppointments(days: number = 7) {
    return this.request(`/salon/appointments?days=${days}`, {
      method: 'GET',
    });
  }

  async createSalonAppointment(appointmentData: any) {
    return this.request('/salon/appointments', {
      method: 'POST',
      body: JSON.stringify(appointmentData),
    });
  }

  async updateSalonAppointment(appointmentId: string, appointmentData: any) {
    return this.request(`/salon/appointments/${appointmentId}`, {
      method: 'PUT',
      body: JSON.stringify(appointmentData),
    });
  }

  // Transaction Management
  async getSalonTransactions(days: number = 7) {
    return this.request(`/salon/transactions?days=${days}`, {
      method: 'GET',
    });
  }

  async recordSalonTransaction(transactionData: any) {
    return this.request('/salon/transactions', {
      method: 'POST',
      body: JSON.stringify(transactionData),
    });
  }

  // Staff Management
  async getSalonStaff() {
    return this.request('/salon/staff', {
      method: 'GET',
    });
  }

  async addSalonStaff(staffData: any) {
    return this.request('/salon/staff', {
      method: 'POST',
      body: JSON.stringify(staffData),
    });
  }

  async updateSalonStaff(staffId: string, staffData: any) {
    return this.request(`/salon/staff/${staffId}`, {
      method: 'PUT',
      body: JSON.stringify(staffData),
    });
  }

  // Analytics
  async getSalonAnalytics(days: number = 30) {
    return this.request(`/salon/analytics?days=${days}`, {
      method: 'GET',
    });
  }

  async getSalonDashboard() {
    return this.request('/salon/dashboard', {
      method: 'GET',
    });
  }
}

export const api = new ApiClient();
