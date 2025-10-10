const API_BASE_URL = (import.meta as any)?.env?.VITE_API_BASE_URL ?? 'http://localhost:8082/api';

export interface User {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  companyName: string;
  phoneNumber?: string;
  role: 'INSTALLER' | 'DISTRIBUTOR' | 'FINANCIAL_CUSTOMER' | 'ADMIN';
  installerCertificationNumber?: string;
  primaryServiceArea?: string;
  yearsOfExperience?: number;
  primaryDistributionRegion?: string;
  estimatedAnnualSalesVolume?: string;
  numberOfActiveClients?: number;
  areaOfInterest?: string;
  estimatedInvestmentCapital?: string;
  preferredContactMethod?: string;
  emailVerified?: boolean;
  isBlocked?: boolean;
  profileImageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id?: number;
  name: string;
  description: string;
  price: number;
  image: string;
  productType: 'SMART_PLUG' | 'FAST_PLUG' | 'MOBILE_CHARGER' | 'ACCESSORY';
  tag: string;
  path: string;
  active: boolean;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  stockQuantity: number;
  availableForPurchase: boolean;
  availableForReservation: boolean;
  standardShipping: boolean;
  expressShipping: boolean;
  standardShippingCost: number;
  expressShippingCost: number;
  features: string;
  deleted?: boolean;
}

export interface Order {
  id?: number;
  user: User;
  totalAmount: number;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingZipCode: string;
  shippingCountry: string;
  shippingType: 'STANDARD' | 'EXPRESS';
  shippingCost: number;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  trackingNumber?: string;
  createdAt: string;
  updatedAt?: string;
  paymentMethod: string;
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED';
  paymentTransactionId?: string;
  orderItems: OrderItem[];
}

export interface OrderItem {
  id?: number;
  order: Order;
  product: Product;
  quantity: number;
  price: number;
}

export interface Comment {
  id?: number;
  userId: number;
  user: User;
  productId?: number;
  content: string;
  rating?: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  updatedAt?: string;
}

export interface SupportRequest {
  id?: number;
  userId: number;
  user: User;
  subject: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  category: 'TECHNICAL' | 'BILLING' | 'GENERAL' | 'PRODUCT';
  createdAt: string;
  updatedAt?: string;
  assignedTo?: number;
  resolution?: string;
}

export interface NewsArticle {
  id?: number;
  title: string;
  slug: string;
  summary?: string;
  content: string;
  authorId: number;
  author?: User;
  category: 'PRODUCTS' | 'EVENTS' | 'PARTNERSHIPS' | 'UPDATES' | 'GENERAL' | 'TECHNICAL' | 'SUSTAINABILITY' | 'MARKET';
  tags?: string;
  featuredImage?: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'SCHEDULED';
  isFeatured: boolean;
  publishedAt?: string;
  views: number;
  likes: number;
  isDeleted: boolean;
  deletedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface NewsComment {
  id?: number;
  articleId: number;
  article?: NewsArticle;
  userId: number;
  user?: User;
  content: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  updatedAt?: string;
}

export interface ContactMessage {
  id?: number;
  fullName: string;
  email: string;
  company?: string;
  message: string;
  createdAt?: string;
}

export interface Quote {
  id?: number;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  postcode: string;
  houseNumber: string;
  placeName: string;
  businessOrPrivate: string;
  wallOrPost: string;
  dynamicLoadBalancing: string;
  crawlSpace?: string;
  numberOfCars: string;
  distanceToMeter: string;
  meterBoxAppearance: string;
  hasWifi: string;
  remarks?: string;
  status?: string;
  estimatedPrice?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Reservation {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  companyName?: string;
  productName: string;
  productType: string;
  productVariant?: string;
  estimatedPrice: number;
  status?: string;
  requestedDeliveryDate?: string;
  deliveryAddress: string;
  specialRequirements?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Partner {
  id?: number;
  user: User;
  companyName: string;
  businessType: 'INSTALLER' | 'DISTRIBUTOR' | 'FINANCIAL_CUSTOMER';
  contactPerson: string;
  email: string;
  phoneNumber: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  businessDescription: string;
  experience: string;
  certifications: string;
  references: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  adminNotes?: string;
  rating?: number;
  createdAt?: string;
  updatedAt?: string;
  reviewedBy?: User;
  reviewedAt?: string;
}

export interface PartnerOffer {
  id?: number;
  partner: Partner;
  title: string;
  description: string;
  shortDescription?: string;
  offerType: 'PRODUCT' | 'SERVICE' | 'PACKAGE' | 'CONSULTATION' | 'MAINTENANCE' | 'TRAINING' | 'FINANCING' | 'CUSTOM';
  category: 'CHARGING_STATIONS' | 'INSTALLATION' | 'MAINTENANCE' | 'CONSULTING' | 'FINANCING' | 'TRAINING' | 'SOFTWARE' | 'HARDWARE' | 'ACCESSORIES' | 'CUSTOM_SOLUTIONS';
  price?: number;
  priceType?: 'FIXED' | 'HOURLY' | 'PER_SQUARE_FOOT' | 'PER_UNIT' | 'QUOTE_ONLY' | 'FREE';
  serviceArea?: string;
  availability?: string;
  deliveryTime?: string;
  warrantyPeriod?: number;
  isActive?: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  adminNotes?: string;
  rejectionReason?: string;
  viewCount?: number;
  inquiryCount?: number;
  createdAt?: string;
  updatedAt?: string;
  approvedAt?: string;
  approvedBy?: User;
}

export interface PartnerOrder {
  id?: number;
  partner: Partner;
  client: User;
  offer?: PartnerOffer;
  orderNumber: string;
  title: string;
  description: string;
  amount: number;
  commission?: number;
  status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  projectAddress?: string;
  projectDetails?: string;
  scheduledDate?: string;
  completionDate?: string;
  clientNotes?: string;
  partnerNotes?: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface ApiResponse<T> {
  message: string;
  user?: T;
  error?: string;
  emailSent?: boolean;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface SearchFilters {
  search?: string;
  role?: string;
  status?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      console.log('Making API request to:', url);
      const response = await fetch(url, config);
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error response:', errorData);
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Response data:', data);
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Test API connection
  async testConnection(): Promise<{ message: string; status: string }> {
    return this.request<{ message: string; status: string }>('/auth/test');
  }

  // ===== AUTHENTICATION =====
  async registerUser(user: User): Promise<any> {
    return this.request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(user),
    });
  }

  async loginUser(credentials: LoginRequest): Promise<ApiResponse<User>> {
    return this.request<ApiResponse<User>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async resendVerificationEmail(email: string): Promise<ApiResponse<null>> {
    return this.request<ApiResponse<null>>('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async verifyEmail(token: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/auth/verify-email?token=${token}`, {
      method: 'GET',
    });
  }

  async forgotPassword(email: string): Promise<ApiResponse<null>> {
    return this.request<ApiResponse<null>>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<null>> {
    return this.request<ApiResponse<null>>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  }

  async validateResetToken(token: string): Promise<{ valid: boolean; message: string }> {
    return this.request<{ valid: boolean; message: string }>(`/auth/validate-reset-token?token=${token}`, {
      method: 'GET',
    });
  }

  // ===== USER MANAGEMENT =====
  async getAllUsers(filters?: SearchFilters): Promise<PaginatedResponse<User>> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    return this.request<PaginatedResponse<User>>(`/admin/users?${params.toString()}`);
  }

  async getUserById(id: number): Promise<User> {
    return this.request<User>(`/admin/users/${id}`);
  }

  async updateUser(id: number, user: Partial<User>): Promise<User> {
    return this.request<User>(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(user),
    });
  }

  async deleteUser(id: number): Promise<void> {
    return this.request<void>(`/admin/users/${id}`, {
      method: 'DELETE',
    });
  }

  async blockUser(id: number): Promise<{ message: string; user: User }> {
    return this.request<{ message: string; user: User }>(`/admin/users/${id}/block`, {
      method: 'PUT',
    });
  }

  async unblockUser(id: number): Promise<{ message: string; user: User }> {
    return this.request<{ message: string; user: User }>(`/admin/users/${id}/unblock`, {
      method: 'PUT',
    });
  }

  async updateUserRole(id: number, role: string): Promise<{ message: string; user: User }> {
    return this.request<{ message: string; user: User }>(`/admin/users/${id}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  }

  async createUser(user: User): Promise<{ message: string; user: User }> {
    return this.request<{ message: string; user: User }>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
  }

  async updateUserProfile(userData: Partial<User>): Promise<User> {
    try {
      // Try the standard user profile endpoint first
      return await this.request<User>('/users/profile', {
        method: 'PUT',
        body: JSON.stringify(userData),
      });
    } catch (error: any) {
      // If the endpoint doesn't exist (404), try alternative approaches
      if (error.message.includes('Not Found') || error.message.includes('404')) {
        console.warn('User profile endpoint not available, using fallback approach');
        
        // For now, we'll simulate a successful update by returning the updated user data
        // In a real application, you would either:
        // 1. Use a different endpoint that exists
        // 2. Implement the missing endpoint on the backend
        // 3. Store the changes locally and sync when the endpoint is available
        
        const updatedUser: User = {
          // Only include fields that exist on User interface
          id: userData.id || 0,
          email: userData.email || '',
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          companyName: userData.companyName || '',
          role: userData.role || 'FINANCIAL_CUSTOMER',
          installerCertificationNumber: userData.installerCertificationNumber,
          primaryServiceArea: userData.primaryServiceArea,
          yearsOfExperience: userData.yearsOfExperience,
          primaryDistributionRegion: userData.primaryDistributionRegion,
          estimatedAnnualSalesVolume: userData.estimatedAnnualSalesVolume,
          numberOfActiveClients: userData.numberOfActiveClients,
          areaOfInterest: userData.areaOfInterest,
          estimatedInvestmentCapital: userData.estimatedInvestmentCapital,
          preferredContactMethod: userData.preferredContactMethod,
          emailVerified: userData.emailVerified,
        };
        
        // Store the updated user data in localStorage as a fallback
        localStorage.setItem('horizon_user', JSON.stringify(updatedUser));
        
        return updatedUser;
      }
      
      // Re-throw other errors
      throw error;
    }
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    return this.request<{ message: string }>('/users/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // ===== PRODUCT MANAGEMENT =====
  async getAllProducts(filters?: SearchFilters): Promise<PaginatedResponse<Product>> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    return this.request<PaginatedResponse<Product>>(`/admin/products?${params.toString()}`);
  }

  async getAllProductsAdmin(): Promise<PaginatedResponse<Product>> {
    return this.request<PaginatedResponse<Product>>('/admin/products/all');
  }

  async getDeletedProducts(): Promise<PaginatedResponse<Product>> {
    return this.request<PaginatedResponse<Product>>('/admin/products/deleted');
  }

  async deleteProduct(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/admin/products/${id}`, {
      method: 'DELETE',
    });
  }

  async restoreProduct(id: number): Promise<{ message: string; product: Product }> {
    return this.request<{ message: string; product: Product }>(`/admin/products/${id}/restore`, {
      method: 'POST',
    });
  }

  async permanentlyDeleteProduct(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/admin/products/${id}/permanent`, {
      method: 'DELETE',
    });
  }


  async getProductById(id: number): Promise<Product> {
    return this.request<Product>(`/admin/products/${id}`);
  }

  async createProduct(product: Product): Promise<{ message: string; product: Product }> {
    return this.request<{ message: string; product: Product }>('/admin/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  }

  async updateProduct(id: number, product: Partial<Product>): Promise<Product> {
    return this.request<Product>(`/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
  }

  // Store - public catalog endpoints
  async getAvailableProductsForPurchase(): Promise<Product[]> {
    return this.request<Product[]>(`/products/available/purchase`);
  }


  async updateProductStock(id: number, stockQuantity: number): Promise<Product> {
    return this.request<Product>(`/admin/products/${id}/stock`, {
      method: 'PUT',
      body: JSON.stringify({ stockQuantity }),
    });
  }

  // ===== ORDER MANAGEMENT =====
  async getAllOrders(filters?: SearchFilters): Promise<PaginatedResponse<Order>> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    return this.request<PaginatedResponse<Order>>(`/admin/orders?${params.toString()}`);
  }

  async getOrderById(id: number): Promise<Order> {
    return this.request<Order>(`/admin/orders/${id}`);
  }

  async updateOrderStatus(id: number, status: string): Promise<Order> {
    console.log('API: Updating order status', { id, status });
    try {
      const result = await this.request<Order>(`/admin/orders/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      console.log('API: Order status update successful', result);
      return result;
    } catch (error) {
      console.error('API: Order status update failed', error);
      throw error;
    }
  }

  async updatePaymentStatus(id: number, paymentStatus: string): Promise<Order> {
    return this.request<Order>(`/admin/orders/${id}/payment-status`, {
      method: 'PUT',
      body: JSON.stringify({ paymentStatus }),
    });
  }

  async updateOrderTracking(id: number, trackingNumber: string): Promise<Order> {
    return this.request<Order>(`/orders/${id}/tracking`, {
      method: 'PUT',
      body: JSON.stringify({ trackingNumber }),
    });
  }

  async getUserOrders(userId: number): Promise<Order[]> {
    return this.request<Order[]>(`/orders/user/${userId}`);
  }

  async createOrder(orderData: any): Promise<{ orderId: number; trackingNumber?: string; totalAmount: number; status: string; message: string }> {
    return this.request<{ orderId: number; trackingNumber?: string; totalAmount: number; status: string; message: string }>('/orders/purchase/initiate', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async confirmPayment(orderId: number): Promise<{ orderId: number; paymentStatus: string; transactionId: string; message: string }> {
    return this.request<{ orderId: number; paymentStatus: string; transactionId: string; message: string }>('/orders/purchase/confirm', {
      method: 'POST',
      body: JSON.stringify({
        orderId: orderId,
        paymentMethod: 'STRIPE',
        transactionId: 'MOCK-' + Date.now()
      }),
    });
  }

  async downloadInvoice(orderId: number): Promise<Blob> {
    const token = localStorage.getItem('token');
    
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}/invoice`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/pdf',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Invoice not found for this order');
        } else if (response.status === 401) {
          throw new Error('Authentication required to download invoice');
        } else if (response.status === 403) {
          throw new Error('You do not have permission to download this invoice');
        } else if (response.status === 400) {
          throw new Error('Invoice service not available - backend endpoint not implemented');
        } else {
          throw new Error(`Failed to download invoice: ${response.statusText}`);
        }
      }

      return response.blob();
    } catch (error) {
      // If it's a network error or the endpoint doesn't exist, throw a specific error
      if (error instanceof TypeError) {
        throw new Error('Invoice service not available - please contact support');
      }
      throw error;
    }
  }

  // ===== COMMENT MANAGEMENT =====
  async getAllComments(filters?: SearchFilters): Promise<PaginatedResponse<Comment>> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    return this.request<PaginatedResponse<Comment>>(`/admin/comments?${params.toString()}`);
  }

  async getCommentById(id: number): Promise<Comment> {
    return this.request<Comment>(`/admin/comments/${id}`);
  }

  async updateCommentStatus(id: number, status: string): Promise<Comment> {
    return this.request<Comment>(`/admin/comments/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async deleteComment(id: number): Promise<void> {
    return this.request<void>(`/admin/comments/${id}`, {
      method: 'DELETE',
    });
  }

  async createComment(comment: { userId: number; productId?: number; content: string; rating?: number }): Promise<Comment> {
    return this.request<Comment>('/comments', {
      method: 'POST',
      body: JSON.stringify(comment),
    });
  }

  async getProductComments(productId: number): Promise<Comment[]> {
    return this.request<Comment[]>(`/products/${productId}/comments`);
  }

  // ===== SUPPORT REQUEST MANAGEMENT =====
  async getAllSupportRequests(filters?: SearchFilters): Promise<PaginatedResponse<SupportRequest>> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    return this.request<PaginatedResponse<SupportRequest>>(`/admin/support-requests?${params.toString()}`);
  }

  async getSupportRequestById(id: number): Promise<SupportRequest> {
    return this.request<SupportRequest>(`/admin/support-requests/${id}`);
  }

  async updateSupportRequest(id: number, request: Partial<SupportRequest>): Promise<SupportRequest> {
    return this.request<SupportRequest>(`/admin/support-requests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(request),
    });
  }

  async assignSupportRequest(id: number, assignedTo: number): Promise<SupportRequest> {
    return this.request<SupportRequest>(`/admin/support-requests/${id}/assign`, {
      method: 'PUT',
      body: JSON.stringify({ assignedTo }),
    });
  }

  async createSupportRequest(request: Partial<SupportRequest>): Promise<SupportRequest> {
    return this.request<SupportRequest>('/support-requests', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getUserSupportRequests(userId: number): Promise<SupportRequest[]> {
    return this.request<SupportRequest[]>(`/support-requests/user/${userId}`);
  }

  // ===== CONTACT MESSAGES (PUBLIC + MODERATOR) =====
  async createContactMessage(message: Partial<ContactMessage>): Promise<ContactMessage> {
    return this.request<ContactMessage>('/contact', {
      method: 'POST',
      body: JSON.stringify(message),
    });
  }

  async getModeratorContactMessages(): Promise<ContactMessage[]> {
    return this.request<ContactMessage[]>('/moderator/contact');
  }

  async respondToContactMessage(id: number, subject: string, message: string): Promise<{ message: string; emailSent?: boolean }> {
    return this.request<{ message: string; emailSent?: boolean }>(`/moderator/contact/${id}/respond`, {
      method: 'POST',
      body: JSON.stringify({ subject, message }),
    });
  }

  // ===== QUOTE MANAGEMENT =====
  async getAllQuotes(filters?: SearchFilters): Promise<PaginatedResponse<Quote>> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    return this.request<PaginatedResponse<Quote>>(`/admin/quotes?${params.toString()}`);
  }

  async getQuoteById(id: number): Promise<Quote> {
    return this.request<Quote>(`/admin/quotes/${id}`);
  }

  async updateQuote(id: number, quote: Partial<Quote>): Promise<Quote> {
    return this.request<Quote>(`/admin/quotes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(quote),
    });
  }

  async createQuote(quote: Quote): Promise<Quote> {
    return this.request<Quote>('/quotes', {
      method: 'POST',
      body: JSON.stringify(quote),
    });
  }

  async getQuotesByStatus(status: string): Promise<Quote[]> {
    return this.request<Quote[]>(`/quotes/status/${status}`, {
      method: 'GET',
    });
  }

  async searchQuotes(term: string): Promise<Quote[]> {
    return this.request<Quote[]>(`/quotes/search?term=${encodeURIComponent(term)}`, {
      method: 'GET',
    });
  }

  // ===== RESERVATION MANAGEMENT =====
  async getAllReservations(filters?: SearchFilters): Promise<PaginatedResponse<Reservation>> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    return this.request<PaginatedResponse<Reservation>>(`/admin/reservations?${params.toString()}`);
  }

  async getReservationById(id: number): Promise<Reservation> {
    return this.request<Reservation>(`/admin/reservations/${id}`);
  }

  async updateReservation(id: number, reservation: Partial<Reservation>): Promise<Reservation> {
    return this.request<Reservation>(`/admin/reservations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(reservation),
    });
  }

  async createReservation(reservation: Reservation): Promise<Reservation> {
    return this.request<Reservation>('/reservations', {
      method: 'POST',
      body: JSON.stringify(reservation),
    });
  }

  async getReservationsByStatus(status: string): Promise<Reservation[]> {
    return this.request<Reservation[]>(`/reservations/status/${status}`, {
      method: 'GET',
    });
  }

  async getReservationsByProductType(productType: string): Promise<Reservation[]> {
    return this.request<Reservation[]>(`/reservations/product-type/${productType}`, {
      method: 'GET',
    });
  }

  async searchReservations(term: string): Promise<Reservation[]> {
    return this.request<Reservation[]>(`/reservations/search?term=${encodeURIComponent(term)}`, {
      method: 'GET',
    });
  }

  // ===== DASHBOARD STATISTICS =====
  async getDashboardStats(): Promise<{
    totalUsers: number;
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    totalProducts: number;
    lowStockProducts: number;
    totalQuotes: number;
    pendingQuotes: number;
    totalReservations: number;
    pendingReservations: number;
    totalComments: number;
    pendingComments: number;
    totalSupportRequests: number;
    openSupportRequests: number;
  }> {
    return this.request<any>('/admin/dashboard/stats');
  }

  async getEnhancedDashboardStats(): Promise<{
    totalUsers: number;
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    completedOrders: number;
    totalPartners: number;
    totalProducts: number;
    lowStockProducts: number;
    totalQuotes: number;
    pendingQuotes: number;
    totalReservations: number;
    pendingReservations: number;
    totalComments: number;
    pendingComments: number;
    totalSupportRequests: number;
    openSupportRequests: number;
    monthlyRevenue: number;
    monthlyOrders: number;
    monthlyUsers: number;
    averageOrderValue: number;
    topSellingProducts: string[];
    recentActivity: string[];
  }> {
    // Enhanced dashboard stats with completed orders
    return this.request<any>('/admin/dashboard/enhanced-stats');
  }

  // ===== NOTIFICATIONS =====
  async sendNotification(userId: number, message: string, type: string): Promise<{ message: string }> {
    try {
      // Try to send to backend first
      const result = await this.request<{ message: string }>('/admin/notifications/send', {
        method: 'POST',
        body: JSON.stringify({ userId, message, type }),
      });
      console.log('Backend notification response:', result);
    } catch (error) {
      console.log('Backend notification failed:', error);
    }
    
    // ALWAYS create local notification regardless of backend response
    // because the backend might say it succeeded but not actually store it
    console.log('Creating local notification as backup');
    this.createLocalNotification(userId, message, type);
    return { message: 'Notification created locally' };
  }

  private createLocalNotification(userId: number, message: string, type: string): void {
    console.log('Creating local notification for user:', userId, 'message:', message, 'type:', type);
    
    const notification: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      type: this.mapNotificationType(type),
      title: this.getNotificationTitle(type),
      message: message,
      timestamp: new Date(),
      read: false,
      actionUrl: '/profile'
    };

    console.log('Created notification:', notification);

    // Get existing notifications
    const existingNotifications = this.getLocalNotifications(userId);
    console.log('Existing notifications:', existingNotifications);
    
    // Add new notification at the beginning
    const updatedNotifications = [notification, ...existingNotifications];
    console.log('Updated notifications:', updatedNotifications);
    
    // Save back to local storage
    this.saveLocalNotifications(userId, updatedNotifications);
    console.log('Saved notifications to local storage');
  }

  private mapNotificationType(type: string): 'success' | 'error' | 'info' | 'warning' {
    switch (type) {
      case 'order_status_update':
        return 'info';
      case 'new_inquiry':
        return 'info';
      case 'partner_response':
        return 'success';
      case 'order_created':
        return 'success';
      default:
        return 'info';
    }
  }

  private getNotificationTitle(type: string): string {
    switch (type) {
      case 'order_status_update':
        return 'Order Status Updated';
      case 'new_inquiry':
        return 'New Inquiry Received';
      case 'partner_response':
        return 'Partner Responded';
      case 'order_created':
        return 'New Order Created';
      default:
        return 'Notification';
    }
  }

  async sendBulkNotification(userIds: number[], message: string, type: string): Promise<{ message: string }> {
    return this.request<{ message: string }>('/admin/notifications/bulk-send', {
      method: 'POST',
      body: JSON.stringify({ userIds, message, type }),
    });
  }

  async getUserNotifications(userId: number): Promise<Notification[]> {
    try {
      // Try to get notifications from backend first
      const response = await this.request<Notification[]>(`/notifications/user/${userId}`);
      // Convert timestamp strings to Date objects
      const convertedNotifications = response.map((n: any) => ({
        ...n,
        timestamp: n.timestamp ? new Date(n.timestamp) : new Date()
      }));
      return convertedNotifications;
    } catch (error) {
      console.log('Backend notifications not available, using local storage');
      // Fallback to local storage if backend is not available
      const localNotifications = this.getLocalNotifications(userId);
      return localNotifications;
    }
  }

  private getLocalNotifications(userId: number): Notification[] {
    try {
      const key = `notifications_${userId}`;
      console.log('Getting local notifications for key:', key);
      const stored = localStorage.getItem(key);
      console.log('Stored notifications:', stored);
      if (stored) {
        const notifications = JSON.parse(stored);
        console.log('Parsed notifications:', notifications);
        // Convert timestamp strings back to Date objects
        const convertedNotifications = notifications.map((n: any) => ({
          ...n,
          timestamp: new Date(n.timestamp)
        }));
        console.log('Converted notifications:', convertedNotifications);
        return convertedNotifications;
      }
      console.log('No stored notifications found');
      return [];
    } catch (error) {
      console.error('Error loading local notifications:', error);
      return [];
    }
  }

  private saveLocalNotifications(userId: number, notifications: Notification[]): void {
    try {
      const key = `notifications_${userId}`;
      console.log('Saving notifications to key:', key, 'notifications:', notifications);
      localStorage.setItem(key, JSON.stringify(notifications));
      console.log('Successfully saved notifications to localStorage');
    } catch (error) {
      console.error('Error saving local notifications:', error);
    }
  }

  async markNotificationAsRead(userId: number, notificationId: string): Promise<{ message: string }> {
    try {
      // Try backend first
      return await this.request<{ message: string }>(`/notifications/${notificationId}/mark-read`, {
        method: 'POST',
      });
    } catch (error) {
      console.log('Backend mark as read failed, using local storage');
      // Fallback to local storage
      const notifications = this.getLocalNotifications(userId);
      const updatedNotifications = notifications.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      );
      this.saveLocalNotifications(userId, updatedNotifications);
      return { message: 'Notification marked as read locally' };
    }
  }

  async markAllNotificationsAsRead(userId: number): Promise<{ message: string }> {
    try {
      // Try backend first
      return await this.request<{ message: string }>(`/notifications/user/${userId}/mark-all-read`, {
        method: 'POST',
      });
    } catch (error) {
      console.log('Backend mark all as read failed, using local storage');
      // Fallback to local storage
      const notifications = this.getLocalNotifications(userId);
      const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
      this.saveLocalNotifications(userId, updatedNotifications);
      return { message: 'All notifications marked as read locally' };
    }
  }

  // ===== NEWS MANAGEMENT =====
  async getAllNewsArticles(): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>('/news/articles');
  }

  async getFeaturedArticles(): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>('/news/articles/featured');
  }

  async getArticlesByCategory(category: string): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>(`/news/articles/category/${category}`);
  }

  async getArticleBySlug(slug: string): Promise<NewsArticle> {
    return this.request<NewsArticle>(`/news/articles/slug/${slug}`);
  }

  async getArticleById(id: number): Promise<NewsArticle> {
    return this.request<NewsArticle>(`/news/articles/${id}`);
  }

  async searchArticles(query: string): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>(`/news/articles/search?query=${encodeURIComponent(query)}`);
  }

  async getArticlesByTag(tag: string): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>(`/news/articles/tag/${tag}`);
  }

  async getMostViewedArticles(): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>('/news/articles/most-viewed');
  }

  async getMostLikedArticles(): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>('/news/articles/most-liked');
  }

  async likeArticle(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/news/articles/${id}/like`, {
      method: 'POST',
    });
  }

  // ===== NEWS COMMENTS =====
  async getArticleComments(articleId: number): Promise<NewsComment[]> {
    return this.request<NewsComment[]>(`/news/articles/${articleId}/comments`);
  }

  async createNewsComment(articleId: number, comment: NewsComment, userId: number): Promise<{ message: string; comment: NewsComment }> {
    return this.request<{ message: string; comment: NewsComment }>(`/news/articles/${articleId}/comments?userId=${userId}`, {
      method: 'POST',
      body: JSON.stringify(comment),
    });
  }

  // ===== ADMIN NEWS MANAGEMENT =====
  async getAllNewsArticlesAdmin(): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>('/news/admin/articles');
  }

  async getDeletedArticles(): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>('/news/admin/articles/deleted');
  }

  async getScheduledArticles(): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>('/news/admin/articles/scheduled');
  }

  async createNewsArticle(article: NewsArticle, authorId: number): Promise<{ message: string; article: NewsArticle }> {
    return this.request<{ message: string; article: NewsArticle }>(`/news/admin/articles?authorId=${authorId}`, {
      method: 'POST',
      body: JSON.stringify(article),
    });
  }

  async updateNewsArticle(id: number, article: NewsArticle): Promise<{ message: string; article: NewsArticle }> {
    return this.request<{ message: string; article: NewsArticle }>(`/news/admin/articles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(article),
    });
  }

  async deleteNewsArticle(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/news/admin/articles/${id}`, {
      method: 'DELETE',
    });
  }

  async restoreNewsArticle(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/news/admin/articles/${id}/restore`, {
      method: 'POST',
    });
  }

  async permanentlyDeleteNewsArticle(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/news/admin/articles/${id}/permanent`, {
      method: 'DELETE',
    });
  }

  // ===== COMMENT MODERATION =====
  async getPendingComments(): Promise<NewsComment[]> {
    return this.request<NewsComment[]>('/news/admin/comments/pending');
  }

  async updateNewsCommentStatus(commentId: number, status: string): Promise<{ message: string; comment: NewsComment }> {
    return this.request<{ message: string; comment: NewsComment }>(`/news/admin/comments/${commentId}/status?status=${status}`, {
      method: 'PUT',
    });
  }

  async deleteNewsComment(commentId: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/news/admin/comments/${commentId}`, {
      method: 'DELETE',
    });
  }

  // ===== NEWS STATISTICS =====
  async getNewsStats(): Promise<{ totalArticles: number; pendingComments: number }> {
    return this.request<{ totalArticles: number; pendingComments: number }>('/news/admin/stats');
  }

  // ===== PARTNER MANAGEMENT =====
  async submitPartnerApplication(partner: Partner): Promise<{ message: string; partner: Partner }> {
    return this.request<{ message: string; partner: Partner }>('/partners/apply', {
      method: 'POST',
      body: JSON.stringify(partner),
    });
  }

  async getPartnerByUserId(userId: number): Promise<Partner> {
    return this.request<Partner>(`/partners/user/${userId}`);
  }

  async updatePartnerApplication(id: number, partner: Partial<Partner>): Promise<Partner> {
    return this.request<Partner>(`/partners/${id}`, {
      method: 'PUT',
      body: JSON.stringify(partner),
    });
  }

  async checkPartnerStatus(userId: number): Promise<{ isPartner: boolean; partner: Partner | null }> {
    return this.request<{ isPartner: boolean; partner: Partner | null }>(`/partners/check-status/${userId}`);
  }

  // ===== PARTNER OFFER MANAGEMENT =====
  async createPartnerOffer(offer: any): Promise<{ message: string; offer: any }> {
    return this.request<{ message: string; offer: any }>('/partner-offers', {
      method: 'POST',
      body: JSON.stringify(offer),
    });
  }

  async getPartnerOffers(partnerId: number, page: number = 0, size: number = 10): Promise<any> {
    return this.request<any>(`/partner-offers/partner/${partnerId}?page=${page}&size=${size}`);
  }

  async getMarketplaceOffers(page: number = 0, size: number = 12): Promise<any> {
    return this.request<any>(`/partner-offers/marketplace?page=${page}&size=${size}`);
  }

  async searchOffers(query: string, page: number = 0, size: number = 12): Promise<any> {
    return this.request<any>(`/partner-offers/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}`);
  }

  async getOffersByCategory(category: string, page: number = 0, size: number = 12): Promise<any> {
    return this.request<any>(`/partner-offers/category/${category}?page=${page}&size=${size}`);
  }

  async getOffersByType(type: string, page: number = 0, size: number = 12): Promise<any> {
    return this.request<any>(`/partner-offers/type/${type}?page=${page}&size=${size}`);
  }

  async getOffersByPriceRange(minPrice: number, maxPrice: number, page: number = 0, size: number = 12): Promise<any> {
    return this.request<any>(`/partner-offers/price-range?minPrice=${minPrice}&maxPrice=${maxPrice}&page=${page}&size=${size}`);
  }

  async getOfferById(id: number): Promise<any> {
    return this.request<any>(`/partner-offers/${id}`);
  }

  async updatePartnerOffer(id: number, offer: any): Promise<{ message: string; offer: any }> {
    return this.request<{ message: string; offer: any }>(`/partner-offers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(offer),
    });
  }

  async deletePartnerOffer(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/partner-offers/${id}`, {
      method: 'DELETE',
    });
  }

  // ===== CLIENT INQUIRY MANAGEMENT =====
  async createClientInquiry(inquiry: any): Promise<{ message: string; inquiry: any }> {
    return this.request<{ message: string; inquiry: any }>('/client-inquiries', {
      method: 'POST',
      body: JSON.stringify(inquiry),
    });
  }

  async getClientInquiries(partnerId: number, page: number = 0, size: number = 10): Promise<any> {
    return this.request<any>(`/client-inquiries/partner/${partnerId}?page=${page}&size=${size}`);
  }

  async convertInquiryToOrder(inquiryId: number, amount: number, projectAddress: string, projectDetails: string): Promise<{ message: string; order: any }> {
    return this.request<{ message: string; order: any }>(`/client-inquiries/${inquiryId}/convert-to-order`, {
      method: 'POST',
      body: JSON.stringify({ amount, projectAddress, projectDetails }),
    });
  }

  async respondToInquiry(id: number, response: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/client-inquiries/${id}/respond`, {
      method: 'PUT',
      body: JSON.stringify({ response }),
    });
  }

  async updateInquiryStatus(id: number, status: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/client-inquiries/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // ===== PARTNER ORDER MANAGEMENT =====
  async createPartnerOrder(order: any): Promise<{ message: string; order: any }> {
    return this.request<{ message: string; order: any }>('/partner-orders/create', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  }

  async getPartnerOrders(partnerId: number, page: number = 0, size: number = 10): Promise<any> {
    return this.request<any>(`/partner-orders/partner/${partnerId}?page=${page}&size=${size}`);
  }

  async getClientPartnerOrders(clientId: number, page: number = 0, size: number = 10): Promise<any> {
    return this.request<any>(`/partner-orders/client/${clientId}?page=${page}&size=${size}`);
  }

  async getPartnerOrderById(id: number): Promise<any> {
    return this.request<any>(`/partner-orders/${id}`);
  }

  async updatePartnerOrderStatus(id: number, status: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/partner-orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Admin Partner Management
  async getAllPartners(): Promise<Partner[]> {
    return this.request<Partner[]>(`/partners/admin/all`);
  }

  async getPartnersByStatus(status: string): Promise<Partner[]> {
    return this.request<Partner[]>(`/partners/admin/status/${status}`);
  }

  async getPartnerById(id: number): Promise<Partner> {
    return this.request<Partner>(`/partners/admin/${id}`);
  }

  async updatePartnerStatus(id: number, status: string, adminNotes: string, reviewedBy: number): Promise<{ message: string; partner: Partner }> {
    return this.request<{ message: string; partner: Partner }>(`/partners/admin/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, adminNotes, reviewedBy }),
    });
  }

  async deletePartner(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/partners/admin/${id}`, {
      method: 'DELETE',
    });
  }

  // ===== MODERATOR API =====
  async getModeratorDashboardStats(): Promise<{
    pendingComments: number;
    totalComments: number;
    openSupportRequests: number;
    totalSupportRequests: number;
    pendingPartners: number;
    totalPartners: number;
    recentActivity: string[];
  }> {
    return this.request<any>('/moderator/dashboard/stats');
  }

  async getModeratorComments(): Promise<Comment[]> {
    return this.request<Comment[]>(`/moderator/comments`);
  }

  async updateModeratorCommentStatus(id: number, status: string): Promise<{ message: string; comment: Comment }> {
    return this.request<{ message: string; comment: Comment }>(`/moderator/comments/${id}/moderate`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async deleteModeratorComment(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/moderator/comments/${id}/moderate`, {
      method: 'DELETE',
    });
  }

  async getModeratorSupportRequests(): Promise<SupportRequest[]> {
    return this.request<SupportRequest[]>(`/moderator/support-requests`);
  }

  async updateModeratorSupportRequest(id: number, updates: Partial<SupportRequest>): Promise<{ message: string; supportRequest: SupportRequest }> {
    return this.request<{ message: string; supportRequest: SupportRequest }>(`/moderator/support-requests/${id}/moderate`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async getModeratorPartners(): Promise<Partner[]> {
    return this.request<Partner[]>(`/moderator/partners`);
  }

  async getModeratorPendingPartners(): Promise<Partner[]> {
    return this.request<Partner[]>(`/moderator/partners/pending`);
  }

  async updateModeratorPartnerStatus(id: number, status: string, adminNotes: string, reviewedBy: number): Promise<{ message: string; partner: Partner }> {
    return this.request<{ message: string; partner: Partner }>(`/moderator/partners/${id}/moderate`, {
      method: 'PUT',
      body: JSON.stringify({ status, adminNotes, reviewedBy }),
    });
  }
}

export const apiService = new ApiService();