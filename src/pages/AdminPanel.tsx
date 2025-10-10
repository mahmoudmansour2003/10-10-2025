import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { Checkbox } from '@/components/ui/checkbox';
import { apiService, User, Product, Order, Comment, SupportRequest, Quote, Reservation, SearchFilters, PaginatedResponse } from '@/services/api';
import {
  generateMockUsers,
  generateMockProducts,
  generateMockOrders,
  generateMockComments,
  generateMockSupportRequests,
  generateMockQuotes,
  generateMockReservations,
  getMockDashboardStats
} from '@/services/mock';
import { toast } from 'sonner';
import { 
  Users, 
  UserPlus, 
  Settings, 
  BarChart3, 
  Shield, 
  Activity,
  Edit,
  Trash2,
  Eye,
  Package,
  ShoppingCart,
  MessageSquare,
  HelpCircle,
  FileText,
  Calendar,
  Search,
  Filter,
  Plus,
  Star,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  TrendingUp,
  ShoppingBag,
  MessageCircle,
  Headphones,
  FileCheck,
  CalendarDays,
  RotateCcw,
  X
} from 'lucide-react';

type TabType = 'dashboard' | 'users' | 'products' | 'orders' | 'comments' | 'support' | 'quotes' | 'reservations';

interface CreateProductFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

const CreateProductForm: React.FC<CreateProductFormProps> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    imageFile: null as File | null,
    productType: '',
    tag: '',
    path: '',
    active: true,
    status: 'PENDING',
    stockQuantity: '',
    availableForPurchase: true,
    availableForReservation: true,
    standardShipping: true,
    expressShipping: true,
    standardShippingCost: '',
    expressShippingCost: '',
    features: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const productTypes = [
    { value: 'SMART_PLUG', label: 'Smart Plug' },
    { value: 'MOBILE_CHARGER', label: 'Mobile Charger' },
    { value: 'FAST_PLUG', label: 'Fast Plug' },
    { value: 'ACCESSORY', label: 'Accessory' }
  ];

  const tags = [
    { value: 'HOME', label: 'Home' },
    { value: 'BUSINESS', label: 'Business' },
    { value: 'MOBILE', label: 'Mobile' },
    { value: 'ACCESSORY', label: 'Accessory' }
  ];

  const statuses = [
    { value: 'PENDING', label: 'Pending' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'REJECTED', label: 'Rejected' },
    { value: 'SUSPENDED', label: 'Suspended' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      
      // First create the product without image
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        stockQuantity: parseInt(formData.stockQuantity),
        standardShippingCost: parseFloat(formData.standardShippingCost || '0'),
        expressShippingCost: parseFloat(formData.expressShippingCost || '0'),
        features: formData.features || null,
        image: '/images/placeholder.jpg' // Temporary placeholder
      };

      console.log('Sending product data:', productData);
      const response = await apiService.createProduct(productData);
      console.log('Product created:', response);
      
      // If we have an image file, upload it
      if (formData.imageFile && response.product?.id) {
        try {
          const formDataUpload = new FormData();
          formDataUpload.append('file', formData.imageFile);
          
          const uploadResponse = await fetch(`http://localhost:8081/api/admin/products/${response.product.id}/image`, {
            method: 'POST',
            body: formDataUpload,
          });
          
          if (uploadResponse.ok) {
            console.log('Image uploaded successfully');
          } else {
            console.error('Failed to upload image');
          }
        } catch (uploadError) {
          console.error('Error uploading image:', uploadError);
        }
      }
      
      toast.success('Product created successfully!');
      onSuccess();
    } catch (error) {
      console.error('Failed to create product:', error);
      toast.error('Failed to create product. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-horizop-navy">Basic Information</h3>
          
          <div>
            <Label htmlFor="name">Product Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              placeholder="Enter product name"
            />
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              required
              placeholder="Enter product description"
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="price">Price *</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})}
              required
              placeholder="0.00"
            />
          </div>

          <div>
            <Label htmlFor="image">Product Image *</Label>
            <div className="space-y-2">
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    // Store the file for upload
                    setFormData({...formData, imageFile: file, image: file.name});
                  }
                }}
                required
              />
              {formData.image && (
                <p className="text-sm text-gray-600">Selected: {formData.image}</p>
              )}
            </div>
          </div>
        </div>

        {/* Product Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-horizop-navy">Product Details</h3>
          
          <div>
            <Label htmlFor="productType">Product Type *</Label>
            <Select value={formData.productType} onValueChange={(value) => setFormData({...formData, productType: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Select product type" />
              </SelectTrigger>
              <SelectContent>
                {productTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="tag">Tag *</Label>
            <Select value={formData.tag} onValueChange={(value) => setFormData({...formData, tag: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Select tag" />
              </SelectTrigger>
              <SelectContent>
                {tags.map((tag) => (
                  <SelectItem key={tag.value} value={tag.value}>{tag.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="path">URL Path *</Label>
            <Input
              id="path"
              value={formData.path}
              onChange={(e) => setFormData({...formData, path: e.target.value})}
              required
              placeholder="/product-slug"
            />
          </div>

          <div>
            <Label htmlFor="status">Status *</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {statuses.map((status) => (
                  <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Inventory & Shipping */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-horizop-navy">Inventory</h3>
          
          <div>
            <Label htmlFor="stockQuantity">Stock Quantity *</Label>
            <Input
              id="stockQuantity"
              type="number"
              value={formData.stockQuantity}
              onChange={(e) => setFormData({...formData, stockQuantity: e.target.value})}
              required
              placeholder="0"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="availableForPurchase"
              checked={formData.availableForPurchase}
              onCheckedChange={(checked) => setFormData({...formData, availableForPurchase: checked as boolean})}
            />
            <Label htmlFor="availableForPurchase">Available for Purchase</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="availableForReservation"
              checked={formData.availableForReservation}
              onCheckedChange={(checked) => setFormData({...formData, availableForReservation: checked as boolean})}
            />
            <Label htmlFor="availableForReservation">Available for Reservation</Label>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-horizop-navy">Shipping</h3>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="standardShipping"
              checked={formData.standardShipping}
              onCheckedChange={(checked) => setFormData({...formData, standardShipping: checked as boolean})}
            />
            <Label htmlFor="standardShipping">Standard Shipping</Label>
          </div>

          <div>
            <Label htmlFor="standardShippingCost">Standard Shipping Cost</Label>
            <Input
              id="standardShippingCost"
              type="number"
              step="0.01"
              value={formData.standardShippingCost}
              onChange={(e) => setFormData({...formData, standardShippingCost: e.target.value})}
              placeholder="0.00"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="expressShipping"
              checked={formData.expressShipping}
              onCheckedChange={(checked) => setFormData({...formData, expressShipping: checked as boolean})}
            />
            <Label htmlFor="expressShipping">Express Shipping</Label>
          </div>

          <div>
            <Label htmlFor="expressShippingCost">Express Shipping Cost</Label>
            <Input
              id="expressShippingCost"
              type="number"
              step="0.01"
              value={formData.expressShippingCost}
              onChange={(e) => setFormData({...formData, expressShippingCost: e.target.value})}
              placeholder="0.00"
            />
          </div>
        </div>
      </div>

      {/* Features */}
      <div>
        <h3 className="text-lg font-semibold text-horizop-navy mb-4">Features</h3>
        <Label htmlFor="features">Product Features</Label>
        <Textarea
          id="features"
          value={formData.features}
          onChange={(e) => setFormData({...formData, features: e.target.value})}
          placeholder="Enter product features, one per line or separated by commas"
          rows={4}
        />
        <p className="text-sm text-gray-500 mt-1">
          Enter features as plain text, one per line or separated by commas
        </p>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-2 pt-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
              Creating...
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-2" />
              Create Product
            </>
          )}
        </Button>
      </div>
    </form>
  );
};

const AdminPanel = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [useMock, setUseMock] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('admin.useMock');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  // Data states
  const [users, setUsers] = useState<PaginatedResponse<User>>({ content: [], totalElements: 0, totalPages: 0, size: 10, number: 0, first: true, last: true });
  const [products, setProducts] = useState<PaginatedResponse<Product>>({ content: [], totalElements: 0, totalPages: 0, size: 10, number: 0, first: true, last: true });
  const [orders, setOrders] = useState<PaginatedResponse<Order>>({ content: [], totalElements: 0, totalPages: 0, size: 10, number: 0, first: true, last: true });
  const [comments, setComments] = useState<PaginatedResponse<Comment>>({ content: [], totalElements: 0, totalPages: 0, size: 10, number: 0, first: true, last: true });
  const [supportRequests, setSupportRequests] = useState<PaginatedResponse<SupportRequest>>({ content: [], totalElements: 0, totalPages: 0, size: 10, number: 0, first: true, last: true });
  const [quotes, setQuotes] = useState<PaginatedResponse<Quote>>({ content: [], totalElements: 0, totalPages: 0, size: 10, number: 0, first: true, last: true });
  const [reservations, setReservations] = useState<PaginatedResponse<Reservation>>({ content: [], totalElements: 0, totalPages: 0, size: 10, number: 0, first: true, last: true });
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    totalProducts: 0,
    lowStockProducts: 0,
    totalQuotes: 0,
    pendingQuotes: 0,
    totalReservations: 0,
    pendingReservations: 0,
    totalComments: 0,
    pendingComments: 0,
    totalSupportRequests: 0,
    openSupportRequests: 0
  });

  // Dialog states
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<any>({});

  useEffect(() => {
    loadDashboardStats();
    loadData();
  }, [activeTab, currentPage, filters, useMock]);

  useEffect(() => {
    try { localStorage.setItem('admin.useMock', String(useMock)); } catch {}
  }, [useMock]);

  const loadDashboardStats = async () => {
    try {
      if (useMock) {
        console.log('Using mock data for dashboard stats');
        setStats(getMockDashboardStats());
        return;
      }
      console.log('Calling API: getDashboardStats');
      const dashboardStats = await apiService.getDashboardStats();
      console.log('API Response for dashboard stats:', dashboardStats);
      setStats(dashboardStats);
    } catch (error) {
      console.error('API Error for dashboard stats:', error);
      console.log('Falling back to mock data for dashboard stats');
      setStats(getMockDashboardStats());
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const currentFilters = { ...filters, page: currentPage - 1, size: pageSize };
      
      console.log(`Loading data for tab: ${activeTab}, useMock: ${useMock}, filters:`, currentFilters);
      
      if (useMock) {
        console.log('Using mock data for', activeTab);
        switch (activeTab) {
          case 'users':
            setUsers({ content: generateMockUsers(40), totalElements: 40, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
            break;
          case 'products':
            setProducts({ content: generateMockProducts(24), totalElements: 24, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
            break;
          case 'orders':
            setOrders({ content: generateMockOrders(80), totalElements: 80, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
            break;
          case 'comments':
            setComments({ content: generateMockComments(30), totalElements: 30, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
            break;
          case 'support':
            setSupportRequests({ content: generateMockSupportRequests(20), totalElements: 20, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
            break;
          case 'quotes':
            setQuotes({ content: generateMockQuotes(16), totalElements: 16, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
            break;
          case 'reservations':
            setReservations({ content: generateMockReservations(20), totalElements: 20, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
            break;
        }
        return;
      }

      console.log(`Calling API for ${activeTab} with filters:`, currentFilters);
      switch (activeTab) {
        case 'users':
          const usersData = await apiService.getAllUsers(currentFilters);
          console.log('API Response for users:', usersData);
          setUsers(usersData);
          break;
        case 'products':
          const productsData = await apiService.getAllProductsAdmin();
          console.log('API Response for products:', productsData);
          setProducts(productsData);
          break;
        case 'orders':
          const ordersData = await apiService.getAllOrders(currentFilters);
          console.log('API Response for orders:', ordersData);
          setOrders(ordersData);
          break;
        case 'comments':
          const commentsData = await apiService.getAllComments(currentFilters);
          console.log('API Response for comments:', commentsData);
          setComments(commentsData);
          break;
        case 'support':
          const supportData = await apiService.getAllSupportRequests(currentFilters);
          console.log('API Response for support requests:', supportData);
          setSupportRequests(supportData);
          break;
        case 'quotes':
          const quotesData = await apiService.getAllQuotes(currentFilters);
          console.log('API Response for quotes:', quotesData);
          setQuotes(quotesData);
          break;
        case 'reservations':
          const reservationsData = await apiService.getAllReservations(currentFilters);
          console.log('API Response for reservations:', reservationsData);
          setReservations(reservationsData);
          break;
      }
    } catch (error) {
      console.error(`API Error for ${activeTab}:`, error);
      console.log(`Falling back to mock data for ${activeTab}`);
      // Populate with mock data to visualize UI
      switch (activeTab) {
        case 'users':
          setUsers({ content: generateMockUsers(40), totalElements: 40, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
          break;
        case 'products':
          setProducts({ content: generateMockProducts(24), totalElements: 24, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
          break;
        case 'orders':
          setOrders({ content: generateMockOrders(80), totalElements: 80, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
          break;
        case 'comments':
          setComments({ content: generateMockComments(30), totalElements: 30, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
          break;
        case 'support':
          setSupportRequests({ content: generateMockSupportRequests(20), totalElements: 20, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
          break;
        case 'quotes':
          setQuotes({ content: generateMockQuotes(16), totalElements: 16, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
          break;
        case 'reservations':
          setReservations({ content: generateMockReservations(20), totalElements: 20, totalPages: 1, size: pageSize, number: 0, first: true, last: true });
          break;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setFilters({ ...filters, search: searchTerm });
    setCurrentPage(1);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters({ ...filters, [key]: value });
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleViewItem = (item: any) => {
    setSelectedItem(item);
    setIsViewDialogOpen(true);
  };

  const handleEditItem = (item: any) => {
    setSelectedItem(item);
    setEditFormData(item);
    setIsEditDialogOpen(true);
  };

  const handleDeleteItem = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        switch (activeTab) {
          case 'users':
            await apiService.deleteUser(id);
            break;
          case 'products':
            await apiService.deleteProduct(id);
            break;
          case 'comments':
            await apiService.deleteComment(id);
            break;
        }
        toast.success('Item deleted successfully');
        loadData();
      } catch (error) {
        console.error('Failed to delete item:', error);
        toast.error('Failed to delete item');
      }
    }
  };

  const handleRestoreProduct = async (id: number) => {
    if (window.confirm('Are you sure you want to restore this product?')) {
      try {
        await apiService.restoreProduct(id);
        toast.success('Product restored successfully');
        loadData();
      } catch (error) {
        console.error('Failed to restore product:', error);
        toast.error('Failed to restore product');
      }
    }
  };

  const handlePermanentDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to permanently delete this product? This action cannot be undone.')) {
      try {
        await apiService.permanentlyDeleteProduct(id);
        toast.success('Product permanently deleted');
        loadData();
      } catch (error) {
        console.error('Failed to permanently delete product:', error);
        toast.error('Failed to permanently delete product');
      }
    }
  };

  const loadDeletedProducts = async () => {
    try {
      const deletedProducts = await apiService.getDeletedProducts();
      setProducts(deletedProducts);
      toast.success('Loaded deleted products');
    } catch (error) {
      console.error('Failed to load deleted products:', error);
      toast.error('Failed to load deleted products');
    }
  };

  const handleSaveItem = async () => {
    try {
      let updatedItem;
      switch (activeTab) {
        case 'users':
          updatedItem = await apiService.updateUser(selectedItem.id, editFormData);
          break;
        case 'products':
          updatedItem = await apiService.updateProduct(selectedItem.id, editFormData);
          break;
        case 'comments':
          updatedItem = await apiService.updateCommentStatus(selectedItem.id, editFormData.status);
          break;
        case 'support':
          updatedItem = await apiService.updateSupportRequest(selectedItem.id, editFormData);
          break;
        case 'quotes':
          updatedItem = await apiService.updateQuote(selectedItem.id, editFormData);
          break;
        case 'reservations':
          updatedItem = await apiService.updateReservation(selectedItem.id, editFormData);
          break;
      }
      
      toast.success('Item updated successfully');
      setIsEditDialogOpen(false);
      setSelectedItem(null);
      setEditFormData({});
      loadData();
    } catch (error) {
      console.error('Failed to update item:', error);
      toast.error('Failed to update item');
    }
  };

  const handleStatusChange = async (type: 'comment' | 'support' | 'quote' | 'reservation', id: number, status: any) => {
    try {
      let updatedItem;
      switch (type) {
        case 'comment':
          updatedItem = await apiService.updateCommentStatus(id, status);
          break;
        case 'support':
          updatedItem = await apiService.updateSupportRequest(id, { status });
          break;
        case 'quote':
          updatedItem = await apiService.updateQuote(id, { status });
          break;
        case 'reservation':
          updatedItem = await apiService.updateReservation(id, { status });
          break;
      }
      toast.success('Status updated successfully');
      loadData();
    } catch (error) {
      console.error('Failed to update status:', error);
      toast.error('Failed to update status');
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-500';
      case 'CONFIRMED': return 'bg-blue-500';
      case 'SHIPPED': return 'bg-purple-500';
      case 'DELIVERED': return 'bg-green-500';
      case 'CANCELLED': return 'bg-red-500';
      case 'APPROVED': return 'bg-green-500';
      case 'REJECTED': return 'bg-red-500';
      case 'OPEN': return 'bg-yellow-500';
      case 'IN_PROGRESS': return 'bg-blue-500';
      case 'RESOLVED': return 'bg-green-500';
      case 'CLOSED': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'LOW': return 'bg-green-500';
      case 'MEDIUM': return 'bg-yellow-500';
      case 'HIGH': return 'bg-orange-500';
      case 'URGENT': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-red-500';
      case 'INSTALLER': return 'bg-blue-500';
      case 'DISTRIBUTOR': return 'bg-green-500';
      case 'FINANCIAL_CUSTOMER': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white/80 border-horizop-gold/20">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="h-8 w-8 text-horizop-gold" />
              <div>
                <p className="text-sm font-medium text-horizop-navy/70">Total Users</p>
                <p className="text-2xl font-bold text-horizop-navy">{stats.totalUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 border-horizop-gold/20">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-horizop-navy/70">Total Orders</p>
                <p className="text-2xl font-bold text-horizop-navy">{stats.totalOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 border-horizop-gold/20">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-sm font-medium text-horizop-navy/70">Total Revenue</p>
                <p className="text-2xl font-bold text-horizop-navy">${stats.totalRevenue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 border-horizop-gold/20">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Package className="h-8 w-8 text-purple-500" />
              <div>
                <p className="text-sm font-medium text-horizop-navy/70">Total Products</p>
                <p className="text-2xl font-bold text-horizop-navy">{stats.totalProducts}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white/80 border-horizop-gold/20">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Clock className="h-8 w-8 text-yellow-500" />
              <div>
                <p className="text-sm font-medium text-horizop-navy/70">Pending Orders</p>
                <p className="text-2xl font-bold text-horizop-navy">{stats.pendingOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 border-horizop-gold/20">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-horizop-navy/70">Pending Comments</p>
                <p className="text-2xl font-bold text-horizop-navy">{stats.pendingComments}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 border-horizop-gold/20">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <HelpCircle className="h-8 w-8 text-orange-500" />
              <div>
                <p className="text-sm font-medium text-horizop-navy/70">Open Support</p>
                <p className="text-2xl font-bold text-horizop-navy">{stats.openSupportRequests}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 border-horizop-gold/20">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <FileText className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-sm font-medium text-horizop-navy/70">Pending Quotes</p>
                <p className="text-2xl font-bold text-horizop-navy">{stats.pendingQuotes}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderUsersTable = () => (
    <Card className="bg-white/80 border-horizop-gold/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="h-6 w-6 text-horizop-gold" />
            <span>User Management</span>
          </div>
          <Button
            onClick={() => setIsCreateDialogOpen(true)}
            className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.content.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">
                  {user.firstName} {user.lastName}
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.companyName}</TableCell>
                <TableCell>
                  <Badge className={getRoleBadgeColor(user.role)}>
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={user.emailVerified ? 'bg-green-500' : 'bg-yellow-500'}>
                    {user.emailVerified ? 'Verified' : 'Pending'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewItem(user)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditItem(user)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteItem(user.id!)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderProductsTable = () => (
    <Card className="bg-white/80 border-horizop-gold/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Package className="h-6 w-6 text-horizop-gold" />
            <span>Product Management</span>
          </div>
          <div className="flex space-x-2">
            <Button
              onClick={() => setIsCreateDialogOpen(true)}
              className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
            <Button
              variant="outline"
              onClick={() => loadDeletedProducts()}
              className="text-orange-600 hover:text-orange-700"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              View Deleted
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Deleted</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.content.map((product) => (
              <TableRow key={product.id} className={product.deleted ? 'opacity-60 bg-red-50' : ''}>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell>
                  <Badge className="bg-blue-500">
                    {product.productType}
                  </Badge>
                </TableCell>
                <TableCell>${product.price}</TableCell>
                <TableCell>
                  <Badge className={product.stockQuantity > 10 ? 'bg-green-500' : 'bg-red-500'}>
                    {product.stockQuantity}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={product.active ? 'bg-green-500' : 'bg-red-500'}>
                    {product.active ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={product.deleted ? 'destructive' : 'secondary'}>
                    {product.deleted ? 'Yes' : 'No'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewItem(product)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditItem(product)}
                      disabled={product.deleted}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    {product.deleted ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestoreProduct(product.id!)}
                        className="text-green-600 hover:text-green-700"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteItem(product.id!)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePermanentDelete(product.id!)}
                      className="text-red-800 hover:text-red-900"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderOrdersTable = () => (
    <Card className="bg-white/80 border-horizop-gold/20">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <ShoppingCart className="h-6 w-6 text-horizop-gold" />
          <span>Order Management</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.content.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">#{order.id}</TableCell>
                <TableCell>
                  {order.user.firstName} {order.user.lastName}
                </TableCell>
                <TableCell>${order.totalAmount}</TableCell>
                <TableCell>
                  <Badge className={getStatusBadgeColor(order.status)}>
                    {order.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={order.paymentStatus === 'COMPLETED' ? 'bg-green-500' : 'bg-yellow-500'}>
                    {order.paymentStatus}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewItem(order)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditItem(order)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderCommentsTable = () => (
    <Card className="bg-white/80 border-horizop-gold/20">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MessageSquare className="h-6 w-6 text-horizop-gold" />
          <span>Comment Management</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Content</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {comments.content.map((comment) => (
              <TableRow key={comment.id}>
                <TableCell className="font-medium">
                  {comment.user.firstName} {comment.user.lastName}
                </TableCell>
                <TableCell className="max-w-xs truncate">{comment.content}</TableCell>
                <TableCell>
                  {comment.rating && (
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="ml-1">{comment.rating}</span>
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <Select 
                    value={comment.status} 
                    onValueChange={(value) => handleStatusChange('comment', comment.id!, value)}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="APPROVED">Approved</SelectItem>
                      <SelectItem value="REJECTED">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>{new Date(comment.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewItem(comment)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteItem(comment.id!)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderSupportRequestsTable = () => (
    <Card className="bg-white/80 border-horizop-gold/20">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <HelpCircle className="h-6 w-6 text-horizop-gold" />
          <span>Support Requests</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {supportRequests.content.map((request) => (
              <TableRow key={request.id}>
                <TableCell className="font-medium">
                  {request.user.firstName} {request.user.lastName}
                </TableCell>
                <TableCell className="max-w-xs truncate">{request.subject}</TableCell>
                <TableCell>
                  <Badge className={getPriorityBadgeColor(request.priority)}>
                    {request.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={getStatusBadgeColor(request.status)}>
                    {request.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className="bg-blue-500">
                    {request.category}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(request.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewItem(request)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditItem(request)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderQuotesTable = () => (
    <Card className="bg-white/80 border-horizop-gold/20">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <FileText className="h-6 w-6 text-horizop-gold" />
          <span>Quote Management</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Estimated Price</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotes.content.map((quote) => (
              <TableRow key={quote.id}>
                <TableCell className="font-medium">
                  {quote.firstName} {quote.lastName}
                </TableCell>
                <TableCell>{quote.email}</TableCell>
                <TableCell>{quote.phoneNumber}</TableCell>
                <TableCell>
                  <Badge className={getStatusBadgeColor(quote.status || 'PENDING')}>
                    {quote.status || 'PENDING'}
                  </Badge>
                </TableCell>
                <TableCell>{quote.estimatedPrice || 'N/A'}</TableCell>
                <TableCell>{quote.createdAt ? new Date(quote.createdAt).toLocaleDateString() : 'N/A'}</TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewItem(quote)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditItem(quote)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderReservationsTable = () => (
    <Card className="bg-white/80 border-horizop-gold/20">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Calendar className="h-6 w-6 text-horizop-gold" />
          <span>Reservation Management</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Estimated Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Delivery Date</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reservations.content.map((reservation) => (
              <TableRow key={reservation.id}>
                <TableCell className="font-medium">
                  {reservation.firstName} {reservation.lastName}
                </TableCell>
                <TableCell>{reservation.productName}</TableCell>
                <TableCell>${reservation.estimatedPrice}</TableCell>
                <TableCell>
                  <Badge className={getStatusBadgeColor(reservation.status || 'PENDING')}>
                    {reservation.status || 'PENDING'}
                  </Badge>
                </TableCell>
                <TableCell>{reservation.requestedDeliveryDate || 'N/A'}</TableCell>
                <TableCell>{reservation.createdAt ? new Date(reservation.createdAt).toLocaleDateString() : 'N/A'}</TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewItem(reservation)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditItem(reservation)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderPagination = (data: PaginatedResponse<any>) => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious 
            onClick={() => handlePageChange(currentPage - 1)}
            className={data.first ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
          />
        </PaginationItem>
        {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((page) => (
          <PaginationItem key={page}>
            <PaginationLink
              onClick={() => handlePageChange(page)}
              className={currentPage === page ? 'bg-horizop-gold text-horizop-navy' : 'cursor-pointer'}
            >
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext 
            onClick={() => handlePageChange(currentPage + 1)}
            className={data.last ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-horizop-gold mx-auto"></div>
              <p className="mt-4 text-horizop-navy">Loading admin panel...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-horizop-navy mb-2">Admin Panel</h1>
              <p className="text-horizop-navy/70">Comprehensive system administration and management</p>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="useMockAdmin" checked={useMock} onCheckedChange={(v: any) => setUseMock(Boolean(v))} />
              <label htmlFor="useMockAdmin" className="text-sm text-horizop-navy/80 select-none">Use Mock Data</label>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TabType)} className="mb-6">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="dashboard" className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden md:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span className="hidden md:inline">Users</span>
            </TabsTrigger>
            <TabsTrigger value="products" className="flex items-center space-x-2">
              <Package className="h-4 w-4" />
              <span className="hidden md:inline">Products</span>
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center space-x-2">
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden md:inline">Orders</span>
            </TabsTrigger>
            <TabsTrigger value="comments" className="flex items-center space-x-2">
              <MessageSquare className="h-4 w-4" />
              <span className="hidden md:inline">Comments</span>
            </TabsTrigger>
            <TabsTrigger value="support" className="flex items-center space-x-2">
              <HelpCircle className="h-4 w-4" />
              <span className="hidden md:inline">Support</span>
            </TabsTrigger>
            <TabsTrigger value="quotes" className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span className="hidden md:inline">Quotes</span>
            </TabsTrigger>
            <TabsTrigger value="reservations" className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden md:inline">Reservations</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Search and Filters */}
        {activeTab !== 'dashboard' && (
          <div className="mb-6 flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex gap-2">
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleSearch}>
                <Search className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex gap-2">
              <Select onValueChange={(value) => handleFilterChange('status', value)}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                  <SelectItem value="OPEN">Open</SelectItem>
                  <SelectItem value="CLOSED">Closed</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => setFilters({})}>
                <Filter className="h-4 w-4" />
                Clear
              </Button>
            </div>
          </div>
        )}

        {/* Content */}
        <TabsContent value="dashboard" className="space-y-6">
          {renderDashboard()}
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          {renderUsersTable()}
          {renderPagination(users)}
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          {renderProductsTable()}
          {renderPagination(products)}
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          {renderOrdersTable()}
          {renderPagination(orders)}
        </TabsContent>

        <TabsContent value="comments" className="space-y-6">
          {renderCommentsTable()}
          {renderPagination(comments)}
        </TabsContent>

        <TabsContent value="support" className="space-y-6">
          {renderSupportRequestsTable()}
          {renderPagination(supportRequests)}
        </TabsContent>

        <TabsContent value="quotes" className="space-y-6">
          {renderQuotesTable()}
          {renderPagination(quotes)}
        </TabsContent>

        <TabsContent value="reservations" className="space-y-6">
          {renderReservationsTable()}
          {renderPagination(reservations)}
        </TabsContent>

        {/* View Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>View Details</DialogTitle>
            </DialogHeader>
            {selectedItem && (
              <div className="space-y-2 text-sm">
                {Object.entries(selectedItem).map(([key, value]) => (
                  <div key={key} className="grid grid-cols-3 gap-2">
                    <div className="font-medium text-horizop-navy col-span-1 break-words">{key}</div>
                    <div className="col-span-2 break-words">
                      {typeof value === 'object' && value !== null
                        ? JSON.stringify(value)
                        : String(value)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Item</DialogTitle>
            </DialogHeader>
            {selectedItem && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {Object.keys(editFormData).map((key) => (
                    <div key={key}>
                      <Label htmlFor={key}>{key}</Label>
                      {typeof editFormData[key] === 'boolean' ? (
                        <Select 
                          value={editFormData[key] ? 'true' : 'false'} 
                          onValueChange={(value) => setEditFormData({...editFormData, [key]: value === 'true'})}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="true">True</SelectItem>
                            <SelectItem value="false">False</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : typeof editFormData[key] === 'string' && editFormData[key].length > 100 ? (
                        <Textarea
                          value={editFormData[key] || ''}
                          onChange={(e) => setEditFormData({...editFormData, [key]: e.target.value})}
                        />
                      ) : (
                        <Input
                          value={editFormData[key] || ''}
                          onChange={(e) => setEditFormData({...editFormData, [key]: e.target.value})}
                        />
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-end space-x-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsEditDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
                    onClick={handleSaveItem}
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Create Product Dialog */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Product</DialogTitle>
            </DialogHeader>
            <CreateProductForm 
              onClose={() => setIsCreateDialogOpen(false)}
              onSuccess={() => {
                setIsCreateDialogOpen(false);
                loadData(); // Refresh the products list
              }}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminPanel; 