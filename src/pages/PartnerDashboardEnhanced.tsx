import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { apiService, Partner } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  MessageSquare, 
  ShoppingCart, 
  DollarSign,
  TrendingUp,
  Users,
  Star,
  Clock,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  Upload,
  Settings,
  BarChart3,
  FileText,
  CheckCircle,
  AlertTriangle,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import { 
  LineChart, 
  BarChart, 
  PieChart, 
  MetricCard, 
  ProgressChart 
} from '@/components/charts';
import { 
  ActivityFeed, 
  StatusOverview
} from '@/components/widgets';
import { 
  getPartnerMonthlyRevenue,
  getOrderVolumeTrends,
  getServiceCategoryBreakdown,
  calculateTrend,
  createChartDataset,
  CHART_COLORS
} from '@/utils/chartData';

interface PartnerOffer {
  id: number;
  title: string;
  description: string;
  shortDescription: string;
  offerType: string;
  category: string;
  price: number;
  priceType: string;
  status: string;
  viewCount: number;
  inquiryCount: number;
  createdAt: string;
  isActive: boolean;
}

interface ClientInquiry {
  id: number;
  subject: string;
  message: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  status: string;
  createdAt: string;
  isUrgent: boolean;
}

interface PartnerOrder {
  id: number;
  orderNumber: string;
  title: string;
  description: string;
  amount: number;
  commission?: number;
  status: string;
  clientName: string;
  createdAt: string;
  scheduledDate?: string;
  completionDate?: string;
  projectAddress?: string;
  clientNotes?: string;
  partnerNotes?: string;
  client: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    companyName: string;
  };
  offer?: {
    id: number;
    title: string;
  };
}

const PartnerDashboardEnhanced: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { refreshNotifications } = useNotifications();
  const navigate = useNavigate();
  
  const [partner, setPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Dashboard stats
  const [stats, setStats] = useState({
    totalOffers: 0,
    activeOffers: 0,
    pendingOffers: 0,
    totalInquiries: 0,
    newInquiries: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    monthlyRevenue: 0
  });

  // Data arrays
  const [offers, setOffers] = useState<PartnerOffer[]>([]);
  const [inquiries, setInquiries] = useState<ClientInquiry[]>([]);
  const [orders, setOrders] = useState<PartnerOrder[]>([]);

  // Enhanced partner dashboard state
  const [dashboardData, setDashboardData] = useState({
    monthlyRevenue: 0,
    totalSales: 0,
    pendingOrders: 0,
    completedOrders: 0,
    averageRating: 0,
    totalViews: 0,
    totalInquiries: 0,
    orderCompletionRate: 0
  });
  const [chartData, setChartData] = useState({
    monthlyRevenue: { labels: [], data: [] },
    orderVolume: { labels: [], data: [] },
    serviceBreakdown: { labels: [], data: [], colors: [] }
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [isChartsLoading, setIsChartsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<PartnerOrder | null>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    checkPartnerStatus();
  }, [user, navigate]);

  const checkPartnerStatus = async () => {
    try {
      const response = await apiService.checkPartnerStatus(user!.id!);
      if (!response.isPartner) {
        toast.error('Access denied. You must be an approved partner to access this portal.');
        navigate('/partner-program');
        return;
      }
      setPartner(response.partner);
      // Load dashboard data with the partner from response
      loadDashboardData(response.partner);
    } catch (error) {
      console.error('Failed to check partner status:', error);
      toast.error('Failed to verify partner status');
      navigate('/partner-program');
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardData = async (partnerData?: any) => {
    try {
      setIsChartsLoading(true);
      
      const currentPartner = partnerData || partner;
      if (!currentPartner) {
        console.error('No partner data available');
        return;
      }
      
      // Load offers
      const offersResponse = await apiService.getPartnerOffers(currentPartner.id!, 0, 50);
      setOffers((offersResponse as any).content || offersResponse || []);
      
      // Load inquiries
      const inquiriesResponse = await apiService.getClientInquiries(currentPartner.id!, 0, 50);
      setInquiries((inquiriesResponse as any).content || inquiriesResponse || []);
      
      // Load orders
      const ordersResponse = await apiService.getPartnerOrders(currentPartner.id!, 0, 50);
      setOrders((ordersResponse as any).content || ordersResponse || []);
      
      // Calculate stats
      const offers = offersResponse.content || [];
      const inquiries = inquiriesResponse.content || [];
      const orders = ordersResponse.content || [];
      
      const activeOffers = offers.filter(offer => offer.status === 'APPROVED' && offer.isActive).length;
      const pendingOffers = offers.filter(offer => offer.status === 'PENDING').length;
      const newInquiries = inquiries.filter(inquiry => inquiry.status === 'NEW').length;
      const pendingOrders = orders.filter(order => order.status === 'PENDING').length;
      const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
      
      setStats({
        totalOffers: offers.length,
        activeOffers,
        pendingOffers,
        totalInquiries: inquiries.length,
        newInquiries,
        totalOrders: orders.length,
        pendingOrders,
        totalRevenue,
        monthlyRevenue: totalRevenue * 0.8 // Mock calculation
      });

      // Process enhanced dashboard data
      processEnhancedDashboardData(offers, inquiries, orders);
      processChartData(offers, orders);
      processRecentActivity(offers, inquiries, orders);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsChartsLoading(false);
    }
  };

  const processEnhancedDashboardData = (offers: PartnerOffer[], inquiries: ClientInquiry[], orders: PartnerOrder[]) => {
    const currentPartner = partner;
    const monthlyRevenue = orders
      .filter(order => {
        const orderDate = new Date(order.createdAt);
        const now = new Date();
        return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
      })
      .reduce((sum, order) => sum + order.amount, 0);

    const totalSales = orders.reduce((sum, order) => sum + order.amount, 0);
    const pendingOrders = orders.filter(order => order.status === 'PENDING').length;
    const completedOrders = orders.filter(order => order.status === 'COMPLETED').length;
    const totalViews = offers.reduce((sum, offer) => sum + (offer.viewCount || 0), 0);
    const totalInquiries = inquiries.length;
    
    // Calculate Order Completion Rate (completed orders / total orders)
    const totalOrders = orders.length;
    const orderCompletionRate = totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0;

    setDashboardData({
      monthlyRevenue,
      totalSales,
      pendingOrders,
      completedOrders,
      averageRating: currentPartner?.rating || 0, // Real partner rating
      totalViews,
      totalInquiries,
      orderCompletionRate // Replaced conversionRate with orderCompletionRate
    });
  };

  const processChartData = (offers: PartnerOffer[], orders: PartnerOrder[]) => {
    const monthlyRevenue = getPartnerMonthlyRevenue(orders, partner?.id);
    const orderVolume = getOrderVolumeTrends(orders);
    const serviceBreakdown = getServiceCategoryBreakdown(offers);

    setChartData({
      monthlyRevenue,
      orderVolume,
      serviceBreakdown
    });
  };

  const processRecentActivity = (offers: PartnerOffer[], inquiries: ClientInquiry[], orders: PartnerOrder[]) => {
    const activities = [
      ...offers.slice(0, 3).map(offer => ({
        id: `offer-${offer.id}`,
        type: 'application' as const,
        title: 'New Offer Created',
        description: `"${offer.title}" submitted for review`,
        timestamp: offer.createdAt,
        status: 'info' as const
      })),
      ...inquiries.slice(0, 3).map(inquiry => ({
        id: `inquiry-${inquiry.id}`,
        type: 'order' as const,
        title: 'New Inquiry Received',
        description: `Inquiry from ${inquiry.clientName}`,
        timestamp: inquiry.createdAt,
        status: 'success' as const
      })),
      ...orders.slice(0, 2).map(order => ({
        id: `order-${order.id}`,
        type: 'order' as const,
        title: 'Order Status Update',
        description: `Order #${order.orderNumber} is ${order.status}`,
        timestamp: order.createdAt,
        status: 'info' as const
      }))
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 8);

    setRecentActivity(activities);
  };

  const handleCreateOffer = () => {
    navigate('/partner/offers/create');
  };

  const handleMarkAsViewed = async (inquiryId: number) => {
    try {
      await apiService.updateInquiryStatus(inquiryId, 'VIEWED');
      // Reload inquiries
      const inquiriesResponse = await apiService.getClientInquiries(user!.id!, 0, 50);
      setInquiries((inquiriesResponse as any).content || inquiriesResponse || []);
    } catch (error) {
      console.error('Failed to mark inquiry as viewed:', error);
    }
  };

  const handleRespondToInquiry = async (inquiryId: number) => {
    const response = prompt('Enter your response to the client:');
    if (response) {
      try {
        await apiService.respondToInquiry(inquiryId, response);
        // Reload inquiries
        const inquiriesResponse = await apiService.getClientInquiries(user!.id!, 0, 50);
        setInquiries((inquiriesResponse as any).content || inquiriesResponse || []);
      } catch (error) {
        console.error('Failed to respond to inquiry:', error);
      }
    }
  };

  const handleConvertToOrder = async (inquiryId: number) => {
    const amount = prompt('Enter the order amount:');
    const projectAddress = prompt('Enter project address:');
    const projectDetails = prompt('Enter project details:');
    
    if (amount && projectAddress && projectDetails) {
      try {
        await apiService.convertInquiryToOrder(
          inquiryId, 
          parseFloat(amount), 
          projectAddress, 
          projectDetails
        );
        // Reload both inquiries and orders
        const [inquiriesResponse, ordersResponse] = await Promise.all([
          apiService.getClientInquiries(user!.id!, 0, 50),
          apiService.getPartnerOrders(user!.id!, 0, 50)
        ]);
        setInquiries((inquiriesResponse as any).content || inquiriesResponse || []);
        setOrders((ordersResponse as any).content || ordersResponse || []);
      } catch (error) {
        console.error('Failed to convert inquiry to order:', error);
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, status: string) => {
    console.log('Updating order status:', orderId, 'to:', status);
    try {
      await apiService.updatePartnerOrderStatus(orderId, status);
      toast.success(`Order status updated to ${status}`);
      
      // Reload orders
      const ordersResponse = await apiService.getPartnerOrders(partner!.id!, 0, 50);
      setOrders((ordersResponse as any).content || ordersResponse || []);
      
      // Send notification to client
      const order = orders.find(o => o.id === orderId);
      console.log('Found order for notification:', order);
      if (order) {
        console.log('Sending notification to client ID:', order.client.id);
        try {
          await apiService.sendNotification(
            order.client.id, 
            `Your order #${order.orderNumber} status has been updated to ${status}`,
            'order_status_update'
          );
          console.log(`Notification sent to client for order #${order.orderNumber}`);
          
          // Refresh notifications to show the new one
          setTimeout(() => {
            refreshNotifications();
          }, 1000);
        } catch (notificationError) {
          console.error('Failed to send notification:', notificationError);
        }
      } else {
        console.log('No order found with ID:', orderId);
      }
    } catch (error) {
      console.error('Failed to update order status:', error);
      toast.error('Failed to update order status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED':
        return 'bg-blue-100 text-blue-800';
      case 'IN_PROGRESS':
        return 'bg-purple-100 text-purple-800';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      case 'DISPUTED':
        return 'bg-orange-100 text-orange-800';
      case 'REFUNDED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleViewOrderDetails = (order: PartnerOrder) => {
    setSelectedOrder(order);
    setShowOrderModal(true);
  };

  const closeOrderModal = () => {
    setShowOrderModal(false);
    setSelectedOrder(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-horizop-navy via-horizop-navy to-horizop-gold flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-horizop-gold mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading partner dashboard...</p>
        </div>
      </div>
    );
  }

  if (!partner) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-horizop-navy via-horizop-navy to-horizop-gold flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
          <p className="text-white/80 mb-4">You must be an approved partner to access this portal.</p>
          <Button onClick={() => navigate('/partner-program')} className="bg-horizop-gold text-horizop-navy hover:bg-horizop-gold/90">
            Apply to Become a Partner
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-horizop-navy to-horizop-gold text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Building2 className="h-12 w-12 text-horizop-gold" />
              <div>
                <h1 className="text-3xl font-bold">Partner Dashboard</h1>
                <p className="text-white/80">Welcome back, {partner.companyName}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-horizop-gold text-horizop-navy px-3 py-1">
                {partner.status}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="offers">Offers</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          {/* Enhanced Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Enhanced Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Monthly Revenue"
                value={`$${dashboardData.monthlyRevenue.toLocaleString()}`}
                icon={<DollarSign className="h-6 w-6" />}
                loading={isChartsLoading}
              />
              <MetricCard
                title="Total Sales"
                value={`$${dashboardData.totalSales.toLocaleString()}`}
                icon={<TrendingUp className="h-6 w-6" />}
                loading={isChartsLoading}
              />
              <MetricCard
                title="Pending Orders"
                value={dashboardData.pendingOrders}
                icon={<Clock className="h-6 w-6" />}
                loading={isChartsLoading}
              />
              <MetricCard
                title="Completion Rate"
                value={`${dashboardData.orderCompletionRate.toFixed(1)}%`}
                icon={<BarChart3 className="h-6 w-6" />}
                loading={isChartsLoading}
              />
            </div>


            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LineChart
                data={{
                  labels: chartData.monthlyRevenue.labels,
                  datasets: [createChartDataset('Monthly Revenue', chartData.monthlyRevenue.data, {
                    backgroundColor: CHART_COLORS.success,
                    borderColor: CHART_COLORS.success,
                    fill: true
                  })]
                }}
                title="Monthly Revenue Trend"
                subtitle="Last 6 months"
                loading={isChartsLoading}
              />
              <LineChart
                data={{
                  labels: chartData.orderVolume.labels,
                  datasets: [createChartDataset('Order Volume', chartData.orderVolume.data, {
                    backgroundColor: CHART_COLORS.primary,
                    borderColor: CHART_COLORS.primary,
                    fill: true
                  })]
                }}
                title="Order Volume Trends"
                subtitle="Last 30 days"
                loading={isChartsLoading}
              />
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PieChart
                data={{
                  labels: chartData.serviceBreakdown.labels,
                  datasets: [{
                    label: 'Services',
                    data: chartData.serviceBreakdown.data,
                    backgroundColor: chartData.serviceBreakdown.colors,
                    borderColor: chartData.serviceBreakdown.colors,
                    borderWidth: 2
                  }]
                }}
                title="Service Category Breakdown"
                subtitle="Current distribution"
                loading={isChartsLoading}
                donut={true}
              />
              <StatusOverview
                items={[
                  {
                    label: 'Active Offers',
                    value: stats.activeOffers,
                    total: stats.totalOffers,
                    status: 'success',
                    description: 'Approved'
                  },
                  {
                    label: 'Pending Offers',
                    value: stats.pendingOffers,
                    total: stats.totalOffers,
                    status: 'warning',
                    description: 'Under review'
                  },
                  {
                    label: 'Completed Orders',
                    value: dashboardData.completedOrders,
                    total: stats.totalOrders,
                    status: 'success',
                    description: 'This month'
                  }
                ]}
                title="Performance Overview"
                loading={isChartsLoading}
              />
            </div>

            {/* Activity Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ActivityFeed
                  activities={recentActivity}
                  loading={isChartsLoading}
                  maxItems={6}
                />
              </div>
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-horizop-navy">
                      Performance Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Average Rating</span>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="font-semibold">{dashboardData.averageRating}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Total Views</span>
                        <Badge className="bg-blue-100 text-blue-800">{dashboardData.totalViews}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Total Inquiries</span>
                        <Badge className="bg-green-100 text-green-800">{dashboardData.totalInquiries}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Inquiries Tab */}

          {/* Other tabs remain the same */}
          <TabsContent value="offers" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-horizop-navy">My Offers</h2>
              <Button onClick={handleCreateOffer}>
                <Plus className="h-4 w-4 mr-2" />
                Create New Offer
              </Button>
            </div>
            {/* Offers content */}
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-horizop-navy">My Orders</h2>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                {orders.length} Total
              </Badge>
            </div>
            
            <div className="grid gap-4">
              {orders.map((order) => (
                <Card key={order.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{order.title}</h3>
                        <Badge 
                          className={getStatusColor(order.status)}
                        >
                          {order.status}
                        </Badge>
                      </div>
                      <p className="text-gray-600 mb-2">{order.description}</p>
                      <div className="text-sm text-gray-500 space-y-1">
                        <p><strong>Order #:</strong> {order.orderNumber}</p>
                        <p><strong>Amount:</strong> ${order.amount}</p>
                        <p><strong>Commission:</strong> ${order.commission}</p>
                        <p><strong>Client:</strong> {order.client ? `${order.client.firstName} ${order.client.lastName}` : order.clientName}</p>
                        <p><strong>Created:</strong> {new Date(order.createdAt).toLocaleDateString()}</p>
                        {order.projectAddress && (
                          <p><strong>Project Address:</strong> {order.projectAddress}</p>
                        )}
                        {order.clientNotes && (
                          <p><strong>Client Notes:</strong> {order.clientNotes}</p>
                        )}
                        {order.scheduledDate && (
                          <p><strong>Scheduled:</strong> {new Date(order.scheduledDate).toLocaleString()}</p>
                        )}
                        {order.completionDate && (
                          <p><strong>Completed:</strong> {new Date(order.completionDate).toLocaleDateString()}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id!, e.target.value)}
                        className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-horizop-gold"
                      >
                        <option value="PENDING">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleViewOrderDetails(order)}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
              
              {orders.length === 0 && (
                <Card className="p-8 text-center">
                  <p className="text-gray-500">No orders yet. Convert inquiries to orders to get started!</p>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <h2 className="text-2xl font-bold text-horizop-navy">Profile Settings</h2>
            {/* Profile content */}
          </TabsContent>
        </Tabs>
      </div>

      <Footer />

      {/* Order Details Modal */}
      {showOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-horizop-navy">Order Details</h2>
              <Button variant="outline" onClick={closeOrderModal}>
                ✕
              </Button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold text-gray-700">Order Information</h3>
                  <p><strong>Order #:</strong> {selectedOrder.orderNumber}</p>
                  <p><strong>Title:</strong> {selectedOrder.title}</p>
                  <p><strong>Status:</strong> 
                    <Badge className={`ml-2 ${getStatusColor(selectedOrder.status)}`}>
                      {selectedOrder.status}
                    </Badge>
                  </p>
                  <p><strong>Amount:</strong> ${selectedOrder.amount}</p>
                  <p><strong>Commission:</strong> ${selectedOrder.commission}</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-700">Client Information</h3>
                  <p><strong>Client:</strong> {selectedOrder.clientName}</p>
                  <p><strong>Created:</strong> {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                  {selectedOrder.scheduledDate && (
                    <p><strong>Scheduled:</strong> {new Date(selectedOrder.scheduledDate).toLocaleDateString()}</p>
                  )}
                  {selectedOrder.completionDate && (
                    <p><strong>Completed:</strong> {new Date(selectedOrder.completionDate).toLocaleDateString()}</p>
                  )}
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-700">Description</h3>
                <p className="text-gray-600">{selectedOrder.description}</p>
              </div>
              
              {selectedOrder.projectAddress && (
                <div>
                  <h3 className="font-semibold text-gray-700">Project Address</h3>
                  <p className="text-gray-600">{selectedOrder.projectAddress}</p>
                </div>
              )}
              
              {selectedOrder.projectDetails && (
                <div>
                  <h3 className="font-semibold text-gray-700">Project Details</h3>
                  <p className="text-gray-600">{selectedOrder.projectDetails}</p>
                </div>
              )}
              
              {selectedOrder.clientNotes && (
                <div>
                  <h3 className="font-semibold text-gray-700">Client Notes</h3>
                  <p className="text-gray-600">{selectedOrder.clientNotes}</p>
                </div>
              )}
              
              {selectedOrder.partnerNotes && (
                <div>
                  <h3 className="font-semibold text-gray-700">Partner Notes</h3>
                  <p className="text-gray-600">{selectedOrder.partnerNotes}</p>
                </div>
              )}
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={closeOrderModal}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnerDashboardEnhanced;
