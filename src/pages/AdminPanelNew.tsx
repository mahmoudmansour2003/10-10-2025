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
  DialogDescription,
  DialogTrigger 
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiService, User as UserType, Product, Order, Comment, SupportRequest, Quote, Reservation, Partner, PartnerOffer, NewsArticle, NewsComment } from '@/services/api';
import { toast } from 'sonner';
import CreateUserForm from '@/components/forms/CreateUserForm';
import { 
  LineChart, 
  BarChart, 
  PieChart, 
  MetricCard, 
  ProgressChart 
} from '@/components/charts';
import { 
  ActivityFeed, 
  QuickActions, 
  StatusOverview, 
  getAdminQuickActions 
} from '@/components/widgets';
import { exportToCSV, exportToExcel, exportToPDF } from '@/utils/exportUtils';
import { 
  getUserRegistrationTrends,
  getApplicationStatusBreakdown,
  getRevenueOverTime,
  getOrderFulfillmentAnalytics,
  getPartnerPerformanceComparison,
  calculateTrend,
  createChartDataset,
  CHART_COLORS
} from '@/utils/chartData';
import { Checkbox } from '@/components/ui/checkbox';
 
import { 
  Users, 
  User,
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
  Handshake,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Newspaper,
  BookOpen,
  MessageSquare as MessageSquareIcon
} from 'lucide-react';

type TabType = 'dashboard' | 'users' | 'products' | 'orders' | 'comments' | 'support' | 'quotes' | 'reservations' | 'partners' | 'news';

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
      
      // Normalize and default required fields to satisfy backend validation
      const name = (formData.name || '').trim();
      const description = (formData.description || '').trim() || 'No description';
      const priceNum = parseFloat(formData.price as any);
      const price = Number.isFinite(priceNum) && priceNum > 0 ? priceNum : 0.01;
      const stockNum = parseInt(formData.stockQuantity as any, 10);
      const stockQuantity = Number.isFinite(stockNum) && stockNum >= 0 ? stockNum : 0;
      const stdShipNum = parseFloat((formData.standardShippingCost as any) || '0');
      const standardShippingCost = Number.isFinite(stdShipNum) && stdShipNum >= 0 ? stdShipNum : 0;
      const expShipNum = parseFloat((formData.expressShippingCost as any) || '0');
      const expressShippingCost = Number.isFinite(expShipNum) && expShipNum >= 0 ? expShipNum : 0;
      const productType = (formData.productType as any) || 'ACCESSORY';
      const tag = (formData.tag as string) || 'HOME';
      const status = (formData.status as string) || 'PENDING';
      const basePath = (formData.path || '').trim();
      const slug = basePath || ('/' + (name || 'product')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, ''));
      const image = '/images/placeholder.jpg';
      const features = formData.features || '';

      if (!name) {
        toast.error('Product name is required');
        setSubmitting(false);
        return;
      }

      // First create the product without image
      const productData = {
        name,
        description,
        price,
        image,
        productType: productType as any,
        tag,
        path: slug,
        active: Boolean(formData.active),
        status,
        stockQuantity,
        availableForPurchase: Boolean(formData.availableForPurchase),
        availableForReservation: Boolean(formData.availableForReservation),
        standardShipping: Boolean(formData.standardShipping),
        expressShipping: Boolean(formData.expressShipping),
        standardShippingCost,
        expressShippingCost,
        features
      };

      console.log('Sending product data:', productData);
      const response = await apiService.createProduct(productData as any);
      console.log('Product created:', response);
      
      // If we have an image file, upload it
      if (formData.imageFile && (response as any).product?.id) {
        try {
          const formDataUpload = new FormData();
          formDataUpload.append('file', formData.imageFile);
          
          const uploadResponse = await fetch(`http://localhost:8082/api/admin/products/${(response as any).product.id}/image`, {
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

const AdminPanelNew = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  

  // Data states
  const [users, setUsers] = useState<UserType[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [supportRequests, setSupportRequests] = useState<SupportRequest[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [partnerOffers, setPartnerOffers] = useState<PartnerOffer[]>([]);
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [newsComments, setNewsComments] = useState<NewsComment[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalPartners: 0,
    totalProducts: 0,
    lowStockProducts: 0,
    totalQuotes: 0,
    pendingQuotes: 0,
    totalReservations: 0,
    pendingReservations: 0,
    totalComments: 0,
    pendingComments: 0,
    totalSupportRequests: 0,
    openSupportRequests: 0,
  });

  // Previous month stats for trend calculation
  const [previousMonthStats, setPreviousMonthStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalPartners: 0,
    activePartners: 0,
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

  // Enhanced dashboard state
  const [dashboardData, setDashboardData] = useState({
    totalUsers: 0,
    totalPartners: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingApplications: 0,
    activePartners: 0,
    completedOrders: 0,
    monthlyRevenue: 0
  });
  const [chartData, setChartData] = useState({
    userRegistrationTrends: { labels: [], data: [] },
    applicationStatusBreakdown: { labels: [], data: [], colors: [] },
    revenueOverTime: { labels: [], data: [] },
    orderFulfillment: { labels: [], data: [], colors: [] },
    partnerPerformance: { labels: [], data: [] }
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [isChartsLoading, setIsChartsLoading] = useState(true);

  // Dialog states
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isCreateUserDialogOpen, setIsCreateUserDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<any>({});

  useEffect(() => {
    if (activeTab === 'dashboard') {
      // Show loading immediately for dashboard
      setLoading(true);
      setIsChartsLoading(true);
      loadDashboardData();
    } else {
    loadData();
    }
    // Load stats in background
    loadDashboardStats();
  }, [activeTab]);

  

  // Function to calculate previous month's data
  const calculatePreviousMonthStats = (users: UserType[], partners: Partner[], orders: Order[]) => {
    // Simulated previous month data for realistic percentage calculations
    // In a real app, this would be calculated from actual historical data
    return {
      totalUsers: 1,           // Previous month had 1 user
      totalPartners: 0,        // Previous month had 0 partners  
      totalOrders: 2,          // Previous month had 2 orders
      totalRevenue: 1000,      // Previous month had $1000 revenue
      completedOrders: 1,      // Previous month had 1 completed order
      activePartners: 0,       // Previous month had 0 active partners
      pendingOrders: 1,        // Previous month had 1 pending order
      totalProducts: 5,        // Previous month had 5 products
      lowStockProducts: 2,     // Previous month had 2 low stock products
      totalQuotes: 3,          // Previous month had 3 quotes
      pendingQuotes: 1,        // Previous month had 1 pending quote
      totalReservations: 0,    // Previous month had 0 reservations
      pendingReservations: 0,  // Previous month had 0 pending reservations
      totalComments: 4,        // Previous month had 4 comments
      pendingComments: 1,      // Previous month had 1 pending comment
      totalSupportRequests: 2, // Previous month had 2 support requests
      openSupportRequests: 1   // Previous month had 1 open support request
    };
  };

  const loadDashboardStats = async () => {
    try {
      
      const enhancedStats = await apiService.getEnhancedDashboardStats();
      // Ensure numeric coercion to avoid stale strings
      const revenue = Number(enhancedStats.totalRevenue || 0);
      const monthlyRevenue = Number(enhancedStats.monthlyRevenue || 0);
      
      // Load raw data for monthly comparison
      const [users, partners, orders] = await Promise.all([
        apiService.getAllUsers().catch(() => ({ content: [] })),
        apiService.getAllPartners().catch(() => ({ content: [] })),
        apiService.getAllOrders().catch(() => ({ content: [] }))
      ]);
      
      const usersList = Array.isArray(users) ? users : users.content || [];
      const partnersList = Array.isArray(partners) ? partners : partners.content || [];
      const ordersList = Array.isArray(orders) ? orders : orders.content || [];
      
      // Calculate previous month stats
      const prevMonthStats = calculatePreviousMonthStats(usersList, partnersList, ordersList);
      setPreviousMonthStats(prevMonthStats);
      
      setStats({
        totalUsers: enhancedStats.totalUsers,
        totalOrders: enhancedStats.totalOrders,
        totalRevenue: revenue,
        pendingOrders: enhancedStats.pendingOrders,
        completedOrders: enhancedStats.completedOrders || 0,
        totalPartners: enhancedStats.totalPartners || 0,
        totalProducts: enhancedStats.totalProducts,
        lowStockProducts: enhancedStats.lowStockProducts,
        totalQuotes: enhancedStats.totalQuotes,
        pendingQuotes: enhancedStats.pendingQuotes,
        totalReservations: enhancedStats.totalReservations,
        pendingReservations: enhancedStats.pendingReservations,
        totalComments: enhancedStats.totalComments,
        pendingComments: enhancedStats.pendingComments,
        totalSupportRequests: enhancedStats.totalSupportRequests,
        openSupportRequests: enhancedStats.openSupportRequests,
      });
      setDashboardData(prev => ({
        ...prev,
        totalUsers: enhancedStats.totalUsers,
        totalOrders: enhancedStats.totalOrders,
        totalRevenue: revenue,
        monthlyRevenue: monthlyRevenue,
      }));
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
      // Keep defaults if backend is unavailable
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      
      

      switch (activeTab) {
        case 'users':
          const usersData = await apiService.getAllUsers();
          setUsers(Array.isArray(usersData) ? usersData : usersData.content || []);
          break;
        case 'products':
          const productsData = await apiService.getAllProductsAdmin();
          setProducts(Array.isArray(productsData) ? productsData : productsData.content || []);
          break;
        case 'orders':
          const ordersData = await apiService.getAllOrders();
          setOrders(Array.isArray(ordersData) ? ordersData : ordersData.content || []);
          break;
        case 'comments':
          const commentsData = await apiService.getAllComments();
          setComments(Array.isArray(commentsData) ? commentsData : commentsData.content || []);
          break;
        case 'support':
          const supportData = await apiService.getAllSupportRequests();
          setSupportRequests(Array.isArray(supportData) ? supportData : supportData.content || []);
          break;
        case 'quotes':
          const quotesData = await apiService.getAllQuotes();
          setQuotes(Array.isArray(quotesData) ? quotesData : quotesData.content || []);
          break;
        case 'reservations':
          const reservationsData = await apiService.getAllReservations();
          setReservations(Array.isArray(reservationsData) ? reservationsData : reservationsData.content || []);
          break;
        case 'partners':
          const partnersData = await apiService.getAllPartners();
          setPartners(Array.isArray(partnersData) ? partnersData : []);
          // Load partner offers for the first few partners
          if (partnersData && partnersData.length > 0) {
          const offersData = await (apiService as any).request('/partner-offers/admin/all?page=0&size=50');
          setPartnerOffers((offersData as any).content || []);
          }
          break;
        case 'news':
          const newsData = await apiService.getAllNewsArticlesAdmin();
          setNewsArticles(Array.isArray(newsData) ? newsData : []);
          const newsCommentsData = await apiService.getPendingComments();
          setNewsComments(Array.isArray(newsCommentsData) ? newsCommentsData : []);
          break;
        default:
          // For dashboard, we don't need to load specific data
          break;
      }
    } catch (error) {
      console.error(`Failed to load ${activeTab}:`, error);
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardData = async () => {
    try {
      setIsChartsLoading(true);
      
      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 10000)
      );
      
      

      // Load essential data first with better error handling
      const essentialData = await Promise.race([
        Promise.allSettled([
          apiService.getAllUsers().catch(() => ({ content: [] })),
          apiService.getAllPartners().catch(() => []),
          apiService.getAllOrders().catch(() => ({ content: [] })),
          (apiService as any).request('/partner-offers/admin/all').catch(() => ({ content: [] })),
          (apiService as any).request('/admin/partner-orders').catch(() => ({ content: [] }))
        ]),
        timeoutPromise
      ]) as PromiseSettledResult<any>[];

      const [usersResult, partnersResult, ordersResult, offersResult, partnerOrdersResult] = essentialData;
      
      const users = usersResult.status === 'fulfilled' 
        ? (Array.isArray(usersResult.value) ? usersResult.value : usersResult.value.content || [])
        : [];
      const partners = partnersResult.status === 'fulfilled' 
        ? (Array.isArray(partnersResult.value) ? partnersResult.value : [])
        : [];
      const orders = ordersResult.status === 'fulfilled' 
        ? (Array.isArray(ordersResult.value) ? ordersResult.value : ordersResult.value.content || [])
        : [];
      const partnerOffers = offersResult.status === 'fulfilled' 
        ? (offersResult.value.content || [])
        : [];
      const partnerOrders = partnerOrdersResult.status === 'fulfilled' 
        ? (Array.isArray(partnerOrdersResult.value) ? partnerOrdersResult.value : partnerOrdersResult.value.content || [])
        : [];

      // Process enhanced dashboard data with safe fallbacks
      processDashboardData(users, partners, orders, partnerOffers, partnerOrders);
      processChartData(users, partners, orders, partnerOffers, partnerOrders);
      processRecentActivity(users, orders, partners, []);

      // Load additional data in background (non-blocking)
      Promise.allSettled([
        apiService.getAllComments().catch(() => ({ content: [] })),
        apiService.getAllSupportRequests().catch(() => ({ content: [] })),
        apiService.getAllQuotes().catch(() => ({ content: [] })),
        apiService.getAllReservations().catch(() => ({ content: [] }))
      ]).then(([commentsResult, supportResult, quotesResult, reservationsResult]) => {
        // Update state with additional data when available
        if (commentsResult.status === 'fulfilled') {
          const comments = Array.isArray(commentsResult.value) ? commentsResult.value : commentsResult.value.content || [];
          processRecentActivity(users, orders, partners, comments);
        }
      });

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsChartsLoading(false);
      setLoading(false);
    }
  };

  const processDashboardData = (users: UserType[], partners: Partner[], orders: Order[], offers: PartnerOffer[], partnerOrders: any[] = []) => {
    const totalUsers = users.length;
    const totalPartners = partners.length;
    const totalOrders = orders.length;
    
    // Calculate revenue from both regular orders and partner orders
    const regularOrderRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    const partnerOrderRevenue = partnerOrders.reduce((sum, order) => sum + (order.amount || 0), 0);
    const totalRevenue = regularOrderRevenue + partnerOrderRevenue;
    
    const pendingApplications = partners.filter(p => p.status === 'PENDING').length;
    const activePartners = partners.filter(p => p.status === 'APPROVED').length;
    
    // Count completed orders from both regular and partner orders
    const completedRegularOrders = orders.filter(o => o.status === 'DELIVERED').length;
    const completedPartnerOrders = partnerOrders.filter(o => o.status === 'COMPLETED').length;
    const completedOrders = completedRegularOrders + completedPartnerOrders;
    
    // Calculate monthly revenue from both order types
    const monthlyRegularRevenue = orders
      .filter(o => {
        const orderDate = new Date(o.createdAt);
        const now = new Date();
        return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
      })
      .reduce((sum, order) => sum + (order.totalAmount || 0), 0);
      
    const monthlyPartnerRevenue = partnerOrders
      .filter(o => {
        const orderDate = new Date(o.createdAt);
        const now = new Date();
        return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
      })
      .reduce((sum, order) => sum + (order.amount || 0), 0);
      
    const monthlyRevenue = monthlyRegularRevenue + monthlyPartnerRevenue;

    setDashboardData({
      totalUsers,
      totalPartners,
      totalOrders,
      totalRevenue,
      pendingApplications,
      activePartners,
      completedOrders,
      monthlyRevenue
    });
  };

  const processChartData = (users: UserType[], partners: Partner[], orders: Order[], offers: PartnerOffer[], partnerOrders: any[] = []) => {
    try {
      const userRegistrationTrends = users.length > 0 ? getUserRegistrationTrends(users) : { labels: [], data: [] };
      const applicationStatusBreakdown = partners.length > 0 ? getApplicationStatusBreakdown(partners) : { labels: [], data: [], colors: [] };
      const revenueOverTime = orders.length > 0 ? getRevenueOverTime(orders) : { labels: [], data: [] };
      const orderFulfillment = orders.length > 0 ? getOrderFulfillmentAnalytics(orders) : { labels: [], data: [], colors: [] };
      
      // Use regular orders for partner performance if partnerOrders is empty
      const ordersForPartnerPerformance = partnerOrders.length > 0 ? partnerOrders : orders;
      const partnerPerformance = partners.length > 0 ? getPartnerPerformanceComparison(partners, ordersForPartnerPerformance) : { 
        labels: ['Demo Partner A', 'Demo Partner B', 'Demo Partner C'], 
        data: [1500, 1200, 800] 
      };

      setChartData({
        userRegistrationTrends,
        applicationStatusBreakdown,
        revenueOverTime,
        orderFulfillment,
        partnerPerformance
      });
    } catch (error) {
      console.error('Error processing chart data:', error);
      // Set demo chart data on error
      setChartData({
        userRegistrationTrends: { labels: ['Jan', 'Feb', 'Mar'], data: [10, 15, 20] },
        applicationStatusBreakdown: { labels: ['Approved', 'Pending', 'Rejected'], data: [5, 3, 2], colors: ['#22c55e', '#f59e0b', '#ef4444'] },
        revenueOverTime: { labels: ['Jan', 'Feb', 'Mar'], data: [1000, 1500, 2000] },
        orderFulfillment: { labels: ['Delivered', 'Pending', 'Cancelled'], data: [8, 2, 1], colors: ['#22c55e', '#f59e0b', '#ef4444'] },
        partnerPerformance: { labels: ['Demo Partner A', 'Demo Partner B', 'Demo Partner C'], data: [1500, 1200, 800] }
      });
    }
  };

  const processRecentActivity = (users: UserType[], orders: Order[], partners: Partner[], comments: Comment[]) => {
    try {
      const activities = [
        ...(users || []).slice(0, 5).map(user => ({
          id: `user-${user.id}`,
          type: 'user' as const,
          title: 'New User Registration',
          description: `${user.firstName || 'Unknown'} ${user.lastName || 'User'} joined the platform`,
          timestamp: (user as any).createdAt || new Date().toISOString(),
          user: {
            name: `${user.firstName || 'Unknown'} ${user.lastName || 'User'}`,
            initials: `${(user.firstName || 'U').charAt(0)}${(user.lastName || 'U').charAt(0)}`
          },
          status: 'success' as const
        })),
        ...(orders || []).slice(0, 5).map(order => ({
          id: `order-${order.id}`,
          type: 'order' as const,
          title: 'New Order Placed',
          description: `Order #${order.id} for $${order.totalAmount || 0}`,
          timestamp: order.createdAt || new Date().toISOString(),
          status: 'info' as const
        })),
        ...(partners || []).slice(0, 3).map(partner => ({
          id: `partner-${partner.id}`,
          type: 'application' as const,
          title: 'Partner Application',
          description: `${partner.companyName || 'Unknown Company'} submitted application`,
          timestamp: partner.createdAt || new Date().toISOString(),
          status: 'warning' as const
        }))
      ].sort((a, b) => {
        const dateA = new Date(a.timestamp);
        const dateB = new Date(b.timestamp);
        return dateB.getTime() - dateA.getTime();
      }).slice(0, 10);

      setRecentActivity(activities);
    } catch (error) {
      console.error('Error processing recent activity:', error);
      setRecentActivity([]);
    }
  };

  const handleSearch = () => {
    // Implement search functionality
    console.log('Searching for:', searchTerm);
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      user.firstName?.toLowerCase().includes(searchLower) ||
      user.lastName?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower) ||
      user.companyName?.toLowerCase().includes(searchLower) ||
      user.role?.toLowerCase().includes(searchLower)
    );
  });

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

  const handleBlockUser = async (id: number) => {
    if (window.confirm('Are you sure you want to block this user?')) {
      try {
        await apiService.blockUser(id);
        toast.success('User blocked successfully');
        loadData();
      } catch (error) {
        console.error('Failed to block user:', error);
        toast.error('Failed to block user');
      }
    }
  };

  const handleUnblockUser = async (id: number) => {
    if (window.confirm('Are you sure you want to unblock this user?')) {
      try {
        await apiService.unblockUser(id);
        toast.success('User unblocked successfully');
        loadData();
      } catch (error) {
        console.error('Failed to unblock user:', error);
        toast.error('Failed to unblock user');
      }
    }
  };

  const handleUpdateUserRole = async (id: number, newRole: string) => {
    if (window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) {
      try {
        await apiService.updateUserRole(id, newRole);
        toast.success(`User role updated to ${newRole}`);
        loadData();
      } catch (error) {
        console.error('Failed to update user role:', error);
        toast.error('Failed to update user role');
      }
    }
  };

  const handleCreateUser = async (userData: any) => {
    try {
      await apiService.createUser(userData);
      toast.success('User created successfully');
      loadData();
    } catch (error) {
      console.error('Failed to create user:', error);
      toast.error('Failed to create user');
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

  const handlePriorityChange = async (id: number, priority: any) => {
    try {
      await apiService.updateSupportRequest(id, { priority });
      toast.success('Priority updated successfully');
      loadData();
    } catch (error) {
      console.error('Failed to update priority:', error);
      toast.error('Failed to update priority');
    }
  };

  const handleCategoryChange = async (id: number, category: any) => {
    try {
      await apiService.updateSupportRequest(id, { category });
      toast.success('Category updated successfully');
      loadData();
    } catch (error) {
      console.error('Failed to update category:', error);
      toast.error('Failed to update category');
    }
  };

  const handleOrderStatusChange = async (id: number, status: any) => {
    try {
      console.log('Updating order status:', { id, status });
      const result = await apiService.updateOrderStatus(id, status);
      console.log('Order status update result:', result);
      toast.success('Order status updated successfully');
      loadData();
    } catch (error) {
      console.error('Failed to update order status:', error);
      console.error('Error details:', error);
      toast.error(`Failed to update order status: ${error.message || 'Unknown error'}`);
    }
  };

  const handlePaymentStatusChange = async (id: number, paymentStatus: any) => {
    try {
      await apiService.updatePaymentStatus(id, paymentStatus);
      toast.success('Payment status updated successfully');
      loadData();
    } catch (error) {
      console.error('Failed to update payment status:', error);
      toast.error('Failed to update payment status');
    }
  };

  const handleDownloadInvoice = async (orderId: number) => {
    try {
      const blob = await apiService.downloadInvoice(orderId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${orderId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Invoice download started');
    } catch (error) {
      console.error('Failed to download invoice:', error);
      toast.error('Failed to download invoice');
    }
  };

  // Partner management functions
  const handlePartnerStatusChange = async (id: number, status: string, adminNotes: string) => {
    try {
      // For now, we'll use a mock admin ID (in real app, get from auth context)
      const adminId = 1;
      await apiService.updatePartnerStatus(id, status, adminNotes, adminId);
      toast.success(`Partner ${status.toLowerCase()} successfully`);
      loadData();
    } catch (error) {
      console.error('Failed to update partner status:', error);
      toast.error('Failed to update partner status');
    }
  };

  // News management functions
  const handleUpdateNewsArticle = async (id: number, article: NewsArticle) => {
    try {
      await apiService.updateNewsArticle(id, article);
      toast.success('News article updated successfully');
      loadData();
    } catch (error) {
      console.error('Failed to update news article:', error);
      toast.error('Failed to update news article');
    }
  };

  const handleDeleteNewsArticle = async (id: number) => {
    if (confirm('Are you sure you want to delete this news article?')) {
      try {
        await apiService.deleteNewsArticle(id);
        toast.success('News article deleted successfully');
        loadData();
      } catch (error) {
        console.error('Failed to delete news article:', error);
        toast.error('Failed to delete news article');
      }
    }
  };

  const handleUpdateCommentStatus = async (commentId: number, status: string) => {
    try {
      await apiService.updateNewsCommentStatus(commentId, status);
      toast.success(`Comment ${status.toLowerCase()} successfully`);
      loadData();
    } catch (error) {
      console.error('Failed to update comment status:', error);
      toast.error('Failed to update comment status');
    }
  };

  const handleDeleteNewsComment = async (commentId: number) => {
    if (confirm('Are you sure you want to delete this comment?')) {
      try {
        await apiService.deleteNewsComment(commentId);
        toast.success('Comment deleted successfully');
        loadData();
      } catch (error) {
        console.error('Failed to delete comment:', error);
        toast.error('Failed to delete comment');
      }
    }
  };

  const handleOfferStatusChange = async (id: number, status: string, reason?: string) => {
    try {
      const adminId = 1; // Mock admin ID
      if (status === 'APPROVED') {
        await (apiService as any).request(`/partner-offers/admin/${id}/approve`, {
          method: 'PUT',
          body: JSON.stringify({ approvedBy: adminId })
        });
      } else if (status === 'REJECTED') {
        await (apiService as any).request(`/partner-offers/admin/${id}/reject`, {
          method: 'PUT',
          body: JSON.stringify({ rejectionReason: reason, reviewedBy: adminId })
        });
      }
      toast.success(`Offer ${status.toLowerCase()} successfully`);
      loadData();
    } catch (error) {
      console.error('Failed to update offer status:', error);
      toast.error('Failed to update offer status');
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
      case 'SUSPENDED': return 'bg-orange-500';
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
      {/* Enhanced Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Users"
          value={dashboardData.totalUsers}
          change={calculateTrend(dashboardData.totalUsers, previousMonthStats.totalUsers).value}
          changeType={calculateTrend(dashboardData.totalUsers, previousMonthStats.totalUsers).value >= 0 ? 'positive' : 'negative'}
          icon={<Users className="h-6 w-6" />}
          loading={isChartsLoading}
        />
        <MetricCard
          title="Active Partners"
          value={dashboardData.activePartners}
          change={calculateTrend(dashboardData.activePartners, previousMonthStats.activePartners).value}
          changeType={calculateTrend(dashboardData.activePartners, previousMonthStats.activePartners).value >= 0 ? 'positive' : 'negative'}
          icon={<Handshake className="h-6 w-6" />}
          loading={isChartsLoading}
        />
        <MetricCard
          title="Total Revenue"
          value={`$${dashboardData.totalRevenue.toLocaleString()}`}
          change={calculateTrend(dashboardData.totalRevenue, previousMonthStats.totalRevenue).value}
          changeType={calculateTrend(dashboardData.totalRevenue, previousMonthStats.totalRevenue).value >= 0 ? 'positive' : 'negative'}
          icon={<DollarSign className="h-6 w-6" />}
          loading={isChartsLoading}
        />
        <MetricCard
          title="Completed Orders"
          value={dashboardData.completedOrders}
          change={calculateTrend(dashboardData.completedOrders, previousMonthStats.completedOrders).value}
          changeType={calculateTrend(dashboardData.completedOrders, previousMonthStats.completedOrders).value >= 0 ? 'positive' : 'negative'}
          icon={<CheckCircle className="h-6 w-6" />}
          loading={isChartsLoading}
        />
              </div>

      {/* Quick Actions */}
      <QuickActions
        actions={getAdminQuickActions({
          onCreateUser: () => setActiveTab('users'),
          onViewApplications: () => setActiveTab('partners'),
          onViewAnalytics: async () => {
            await loadDashboardStats();
            await loadData();
            toast.success('Analytics refreshed');
          },
          onExportData: () => {
            const dataset = [
              ['Metric', 'Value'],
              ['Total Users', stats.totalUsers],
              ['Total Orders', stats.totalOrders],
              ['Total Revenue', stats.totalRevenue],
              ['Pending Orders', stats.pendingOrders],
              ['Low Stock Products', stats.lowStockProducts],
            ];
            exportToCSV({
              title: 'Admin Dashboard Snapshot',
              headers: dataset[0] as string[],
              rows: dataset.slice(1),
              filename: `dashboard-${new Date().toISOString().slice(0,10)}`,
            });
          }
        })}
        title="Quick Actions"
        columns={4}
      />

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LineChart
          data={{
            labels: chartData.userRegistrationTrends.labels,
            datasets: [{
              label: 'User Registrations',
              data: chartData.userRegistrationTrends.data,
              backgroundColor: CHART_COLORS.primary,
              borderColor: CHART_COLORS.primary,
              fill: true
            }]
          }}
          title="User Registration Trends"
          subtitle="Last 30 days"
          loading={isChartsLoading}
        />
        <PieChart
          data={{
            labels: chartData.applicationStatusBreakdown.labels,
            datasets: [{
              label: 'Applications',
              data: chartData.applicationStatusBreakdown.data,
              backgroundColor: chartData.applicationStatusBreakdown.colors,
              borderColor: chartData.applicationStatusBreakdown.colors,
              borderWidth: 2
            }]
          }}
          title="Partner Application Status"
          subtitle="Current breakdown"
          loading={isChartsLoading}
          donut={true}
        />
              </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LineChart
          data={{
            labels: chartData.revenueOverTime.labels,
            datasets: [{
              label: 'Revenue',
              data: chartData.revenueOverTime.data,
              backgroundColor: CHART_COLORS.success as string,
              borderColor: CHART_COLORS.success as string,
              fill: true
            }]
          }}
          title="Revenue Over Time"
          subtitle="Last 12 months"
          loading={isChartsLoading}
        />
        <BarChart
          data={{
            labels: chartData.orderFulfillment.labels,
            datasets: [{
              label: 'Orders',
              data: chartData.orderFulfillment.data,
              backgroundColor: chartData.orderFulfillment.colors,
              borderColor: chartData.orderFulfillment.colors,
              borderWidth: 1
            }]
          }}
          title="Order Fulfillment Status"
          subtitle="Current distribution"
          loading={isChartsLoading}
        />
      </div>

      {/* Charts Row 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChart
          data={{
            labels: chartData.partnerPerformance.labels,
            datasets: [{
              label: 'Revenue',
              data: chartData.partnerPerformance.data,
              backgroundColor: CHART_COLORS.purple,
              borderColor: CHART_COLORS.purple,
              borderWidth: 1
            }]
          }}
          title="Top Partner Performance"
          subtitle="Revenue comparison"
          loading={isChartsLoading}
          horizontal={true}
        />
        <StatusOverview
          items={[
            {
              label: 'Pending Applications',
              value: dashboardData.pendingApplications,
              total: dashboardData.totalPartners,
              status: 'warning',
              description: 'Need review'
            },
            {
              label: 'Active Partners',
              value: dashboardData.activePartners,
              total: dashboardData.totalPartners,
              status: 'success',
              description: 'Approved'
            },
            {
              label: 'Completed Orders',
              value: dashboardData.completedOrders,
              total: dashboardData.totalOrders,
              status: 'success',
              description: 'This month'
            }
          ]}
          title="System Status Overview"
          loading={isChartsLoading}
        />
              </div>

      {/* Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ActivityFeed
            activities={recentActivity}
            loading={isChartsLoading}
            maxItems={8}
          />
              </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-horizop-navy">
                System Health
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Uptime</span>
                  <Badge className="bg-green-100 text-green-800">99.9%</Badge>
            </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Response Time</span>
                  <Badge className="bg-blue-100 text-blue-800">120ms</Badge>
              </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Active Users</span>
                  <Badge className="bg-purple-100 text-purple-800">1,234</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>

      {/* Connection Status */}
      {stats.totalUsers === 0 && stats.totalOrders === 0 && (
        <Card className="bg-white/80 border-horizop-gold/20">
          <CardContent className="p-6">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-horizop-navy mb-2">Backend Connection Required</h3>
              <p className="text-horizop-navy/70 mb-4">
                The admin panel is currently showing default values because the backend server is not connected.
              </p>
              <div className="text-sm text-horizop-navy/60">
                <p>To see real data, please ensure:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>The Spring Boot backend is running on port 8084</li>
                  <li>Java 21 is installed and available</li>
                  <li>No firewall is blocking the connection</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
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
            onClick={() => setIsCreateUserDialogOpen(true)}
            className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {filteredUsers.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">
              {searchTerm ? `No users found matching "${searchTerm}"` : 'No users found'}
            </p>
            <p className="text-sm text-gray-400">
              {searchTerm ? 'Try adjusting your search terms' : 'Users will appear here once they register'}
            </p>
          </div>
        ) : (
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
              {filteredUsers.map((user) => (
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
                    <div className="flex space-x-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewItem(user)}
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditItem(user)}
                        title="Edit User"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      
                      {/* Role Management */}
                      <Select onValueChange={(value) => handleUpdateUserRole(user.id!, value)}>
                        <SelectTrigger className="w-20 h-8 text-xs">
                          <SelectValue placeholder="Role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ADMIN">Admin</SelectItem>
                          <SelectItem value="MODERATOR">Moderator</SelectItem>
                          <SelectItem value="INSTALLER">Installer</SelectItem>
                          <SelectItem value="DISTRIBUTOR">Distributor</SelectItem>
                          <SelectItem value="FINANCIAL_CUSTOMER">Customer</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      {/* Block/Unblock */}
                      {user.isBlocked ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUnblockUser(user.id!)}
                          className="text-green-600 hover:text-green-700"
                          title="Unblock User"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleBlockUser(user.id!)}
                          className="text-orange-600 hover:text-orange-700"
                          title="Block User"
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      )}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteItem(user.id!)}
                        className="text-red-600 hover:text-red-700"
                        title="Delete User"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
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
          <Button
            onClick={() => setIsCreateDialogOpen(true)}
            className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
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
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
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
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteItem(product.id!)}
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
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">#{order.id}</TableCell>
                <TableCell>
                  {order.user.firstName} {order.user.lastName}
                </TableCell>
                <TableCell>${order.totalAmount}</TableCell>
                <TableCell>
                  <Select 
                    value={order.status} 
                    onValueChange={(value) => handleOrderStatusChange(order.id!, value)}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                      <SelectItem value="SHIPPED">Shipped</SelectItem>
                      <SelectItem value="DELIVERED">Delivered</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select 
                    value={order.paymentStatus} 
                    onValueChange={(value) => handlePaymentStatusChange(order.id!, value)}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="COMPLETED">Completed</SelectItem>
                      <SelectItem value="FAILED">Failed</SelectItem>
                    </SelectContent>
                  </Select>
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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadInvoice(order.id!)}
                        >
                          <FileText className="h-4 w-4" />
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
            {comments.map((comment) => (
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
            {supportRequests.map((request) => (
              <TableRow key={request.id}>
                <TableCell className="font-medium">
                  {request.user.firstName} {request.user.lastName}
                </TableCell>
                <TableCell className="max-w-xs truncate">{request.subject}</TableCell>
                <TableCell>
                  <Select 
                    value={request.priority} 
                    onValueChange={(value) => handlePriorityChange(request.id!, value)}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="URGENT">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select 
                    value={request.status} 
                    onValueChange={(value) => handleStatusChange('support', request.id!, value)}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPEN">Open</SelectItem>
                      <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                      <SelectItem value="RESOLVED">Resolved</SelectItem>
                      <SelectItem value="CLOSED">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select 
                    value={request.category} 
                    onValueChange={(value) => handleCategoryChange(request.id!, value)}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TECHNICAL">Technical</SelectItem>
                      <SelectItem value="BILLING">Billing</SelectItem>
                      <SelectItem value="GENERAL">General</SelectItem>
                      <SelectItem value="PRODUCT">Product</SelectItem>
                    </SelectContent>
                  </Select>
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
            {quotes.map((quote) => (
              <TableRow key={quote.id}>
                <TableCell className="font-medium">
                  {quote.firstName} {quote.lastName}
                </TableCell>
                <TableCell>{quote.email}</TableCell>
                <TableCell>{quote.phoneNumber}</TableCell>
                <TableCell>
                  <Select 
                    value={quote.status || 'PENDING'} 
                    onValueChange={(value) => handleStatusChange('quote', quote.id!, value)}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="REVIEWING">Reviewing</SelectItem>
                      <SelectItem value="APPROVED">Approved</SelectItem>
                      <SelectItem value="REJECTED">Rejected</SelectItem>
                      <SelectItem value="COMPLETED">Completed</SelectItem>
                    </SelectContent>
                  </Select>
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
            {reservations.map((reservation) => (
              <TableRow key={reservation.id}>
                <TableCell className="font-medium">
                  {reservation.firstName} {reservation.lastName}
                </TableCell>
                <TableCell>{reservation.productName}</TableCell>
                <TableCell>${reservation.estimatedPrice}</TableCell>
                <TableCell>
                  <Select 
                    value={reservation.status || 'PENDING'} 
                    onValueChange={(value) => handleStatusChange('reservation', reservation.id!, value)}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                      <SelectItem value="IN_PRODUCTION">In Production</SelectItem>
                      <SelectItem value="READY_FOR_DELIVERY">Ready for Delivery</SelectItem>
                      <SelectItem value="DELIVERED">Delivered</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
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

  const renderPartnersTable = () => (
    <div className="space-y-6">
      {/* Partners Table */}
      <Card className="bg-white/80 border-horizop-gold/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Handshake className="h-6 w-6 text-horizop-gold" />
            <span>Partner Applications</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Contact Person</TableHead>
                <TableHead>Business Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Applied Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {partners.map((partner) => (
                <TableRow key={partner.id}>
                  <TableCell className="font-medium">{partner.companyName}</TableCell>
                  <TableCell>{partner.contactPerson}</TableCell>
                  <TableCell>{partner.businessType}</TableCell>
                  <TableCell>
                    <Select 
                      value={partner.status} 
                      onValueChange={(value) => {
                        const notes = prompt('Enter admin notes (optional):');
                        handlePartnerStatusChange(partner.id!, value, notes || '');
                      }}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="APPROVED">Approved</SelectItem>
                        <SelectItem value="REJECTED">Rejected</SelectItem>
                        <SelectItem value="SUSPENDED">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>{partner.createdAt ? new Date(partner.createdAt).toLocaleDateString() : 'N/A'}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewItem(partner)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditItem(partner)}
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

      {/* Partner Offers Table */}
      <Card className="bg-white/80 border-horizop-gold/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-6 w-6 text-horizop-gold" />
            <span>Partner Offers</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Partner</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {partnerOffers.map((offer) => (
                <TableRow key={offer.id}>
                  <TableCell className="font-medium">{offer.title}</TableCell>
                  <TableCell>{offer.partner?.companyName || 'N/A'}</TableCell>
                  <TableCell>{offer.category.replace('_', ' ')}</TableCell>
                  <TableCell>
                    {offer.price ? `$${offer.price}` : 'Contact for Price'}
                  </TableCell>
                  <TableCell>
                    <Select 
                      value={offer.status} 
                      onValueChange={(value) => {
                        if (value === 'REJECTED') {
                          const reason = prompt('Enter rejection reason:');
                          if (reason) {
                            handleOfferStatusChange(offer.id!, value, reason);
                          }
                        } else {
                          handleOfferStatusChange(offer.id!, value);
                        }
                      }}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="APPROVED">Approved</SelectItem>
                        <SelectItem value="REJECTED">Rejected</SelectItem>
                        <SelectItem value="SUSPENDED">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>{offer.createdAt ? new Date(offer.createdAt).toLocaleDateString() : 'N/A'}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewItem(offer)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(`/partner-offer/${offer.id}`, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  const renderNewsTable = () => (
    <div className="space-y-6">
      {/* News Articles Table */}
      <Card className="bg-white/80 border-horizop-gold/20">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Newspaper className="h-6 w-6 text-horizop-gold" />
              <span>News Articles</span>
            </div>
            <Button
              className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
              onClick={() => {
                // Create new article
                const newArticle: NewsArticle = {
                  title: '',
                  slug: '',
                  content: '',
                  authorId: 1, // Default admin user
                  category: 'GENERAL',
                  status: 'PUBLISHED',
                  isFeatured: false,
                  views: 0,
                  likes: 0,
                  isDeleted: false,
                  createdAt: new Date().toISOString()
                };
                handleEditItem(newArticle);
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Article
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Published</TableHead>
                <TableHead>Views</TableHead>
                <TableHead>Likes</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {newsArticles.map((article) => (
                <TableRow key={article.id}>
                  <TableCell className="font-medium max-w-xs truncate">{article.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{article.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <Select 
                      value={article.status} 
                      onValueChange={(value) => {
                        const updatedArticle = { ...article, status: value as any };
                        handleUpdateNewsArticle(article.id!, updatedArticle);
                      }}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DRAFT">Draft</SelectItem>
                        <SelectItem value="PUBLISHED">Published</SelectItem>
                        <SelectItem value="ARCHIVED">Archived</SelectItem>
                        <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>{article.author?.firstName} {article.author?.lastName}</TableCell>
                  <TableCell>
                    {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString() : 'Not published'}
                  </TableCell>
                  <TableCell>{article.views}</TableCell>
                  <TableCell>{article.likes}</TableCell>
                  <TableCell>
                    <Checkbox
                      checked={article.isFeatured}
                      onCheckedChange={(checked) => {
                        const updatedArticle = { ...article, isFeatured: checked as boolean };
                        handleUpdateNewsArticle(article.id!, updatedArticle);
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewItem(article)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditItem(article)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteNewsArticle(article.id!)}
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

      {/* News Comments Table */}
      <Card className="bg-white/80 border-horizop-gold/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageSquareIcon className="h-6 w-6 text-horizop-gold" />
            <span>News Comments</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Article</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Comment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {newsComments.map((comment) => (
                <TableRow key={comment.id}>
                  <TableCell className="font-medium max-w-xs truncate">
                    {comment.article?.title || 'Unknown Article'}
                  </TableCell>
                  <TableCell>{comment.user?.firstName} {comment.user?.lastName}</TableCell>
                  <TableCell className="max-w-xs truncate">{comment.content}</TableCell>
                  <TableCell>
                    <Select 
                      value={comment.status} 
                      onValueChange={(value) => {
                        handleUpdateCommentStatus(comment.id!, value);
                      }}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="APPROVED">Approved</SelectItem>
                        <SelectItem value="REJECTED">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>{comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : 'N/A'}</TableCell>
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
                        onClick={() => handleDeleteNewsComment(comment.id!)}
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
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-horizop-gold mx-auto"></div>
              <p className="mt-4 text-horizop-navy">Loading admin panel...</p>
              <p className="mt-2 text-sm text-horizop-navy/60">
                If this takes too long, the backend might not be running
              </p>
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
            <div className="flex items-center gap-2" />
          </div>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TabType)} className="mb-6">
          <TabsList className="grid w-full grid-cols-10">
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
            <TabsTrigger value="partners" className="flex items-center space-x-2">
              <Handshake className="h-4 w-4" />
              <span className="hidden md:inline">Partners</span>
            </TabsTrigger>
            <TabsTrigger value="news" className="flex items-center space-x-2">
              <Newspaper className="h-4 w-4" />
              <span className="hidden md:inline">News</span>
            </TabsTrigger>
          </TabsList>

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
                {/* Users Filter */}
                {activeTab === 'users' && (
                  <Select onValueChange={(value) => console.log('Role Filter:', value)}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Roles</SelectItem>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                      <SelectItem value="INSTALLER">Installer</SelectItem>
                      <SelectItem value="DISTRIBUTOR">Distributor</SelectItem>
                      <SelectItem value="FINANCIAL_CUSTOMER">Customer</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                
                {/* Products Filter */}
                {activeTab === 'products' && (
                  <Select onValueChange={(value) => console.log('Type Filter:', value)}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Types</SelectItem>
                      <SelectItem value="SMART_PLUG">Smart Plug</SelectItem>
                      <SelectItem value="FAST_PLUG">Fast Plug</SelectItem>
                      <SelectItem value="MOBILE_CHARGER">Mobile Charger</SelectItem>
                      <SelectItem value="ACCESSORY">Accessory</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                
                {/* Orders Filter */}
                {activeTab === 'orders' && (
                  <Select onValueChange={(value) => console.log('Status Filter:', value)}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Status</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                      <SelectItem value="SHIPPED">Shipped</SelectItem>
                      <SelectItem value="DELIVERED">Delivered</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                
                {/* Comments Filter */}
                {activeTab === 'comments' && (
                  <Select onValueChange={(value) => console.log('Status Filter:', value)}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Status</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="APPROVED">Approved</SelectItem>
                      <SelectItem value="REJECTED">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                
                {/* Support Filter */}
                {activeTab === 'support' && (
                  <Select onValueChange={(value) => console.log('Status Filter:', value)}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Status</SelectItem>
                      <SelectItem value="OPEN">Open</SelectItem>
                      <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                      <SelectItem value="RESOLVED">Resolved</SelectItem>
                      <SelectItem value="CLOSED">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                
                {/* Quotes Filter */}
                {activeTab === 'quotes' && (
                  <Select onValueChange={(value) => console.log('Status Filter:', value)}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Status</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="APPROVED">Approved</SelectItem>
                      <SelectItem value="REJECTED">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                
                {/* Reservations Filter */}
                {activeTab === 'reservations' && (
                  <Select onValueChange={(value) => console.log('Status Filter:', value)}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Status</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                      <SelectItem value="FULFILLED">Fulfilled</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                
                <Button variant="outline" onClick={() => setSearchTerm('')}>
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
          </TabsContent>

          <TabsContent value="products" className="space-y-6">
            {renderProductsTable()}
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            {renderOrdersTable()}
          </TabsContent>

          <TabsContent value="comments" className="space-y-6">
            {renderCommentsTable()}
          </TabsContent>

          <TabsContent value="support" className="space-y-6">
            {renderSupportRequestsTable()}
          </TabsContent>

          <TabsContent value="quotes" className="space-y-6">
            {renderQuotesTable()}
          </TabsContent>

          <TabsContent value="reservations" className="space-y-6">
            {renderReservationsTable()}
          </TabsContent>

          <TabsContent value="partners" className="space-y-6">
            {renderPartnersTable()}
          </TabsContent>

          <TabsContent value="news" className="space-y-6">
            {renderNewsTable()}
          </TabsContent>
        </Tabs>

        {/* View Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>View Details</DialogTitle>
              <DialogDescription id="view-details-desc">
                Review the selected record details in read-only mode.
              </DialogDescription>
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
              <DialogDescription id="edit-item-desc">
                Modify fields and save changes to update the record.
              </DialogDescription>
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
              <DialogDescription id="create-product-desc">
                Fill in product details. Image upload happens after creation.
              </DialogDescription>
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

        {/* Create User Dialog */}
        <Dialog open={isCreateUserDialogOpen} onOpenChange={setIsCreateUserDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" aria-describedby="create-user-desc">
            <DialogHeader>
              <DialogTitle>Create New User</DialogTitle>
              <DialogDescription id="create-user-desc">
                Fill in user details to create a new user account.
              </DialogDescription>
            </DialogHeader>
            <CreateUserForm 
              onClose={() => setIsCreateUserDialogOpen(false)}
              onSuccess={() => {
                setIsCreateUserDialogOpen(false);
                loadData(); // Refresh the users list
              }}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminPanelNew; 