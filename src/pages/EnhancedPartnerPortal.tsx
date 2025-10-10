import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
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
  QuickActions, 
  StatusOverview, 
  getPartnerQuickActions 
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
  amount: number;
  status: string;
  clientName: string;
  createdAt: string;
  scheduledDate: string;
}

const EnhancedPartnerPortal: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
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
    conversionRate: 0
  });
  const [chartData, setChartData] = useState({
    monthlyRevenue: { labels: [], data: [] },
    orderVolume: { labels: [], data: [] },
    serviceBreakdown: { labels: [], data: [], colors: [] }
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [isChartsLoading, setIsChartsLoading] = useState(true);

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
      loadDashboardData();
    } catch (error) {
      console.error('Failed to check partner status:', error);
      toast.error('Failed to verify partner status');
      navigate('/partner-program');
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardData = async () => {
    try {
      // Load offers
      const offersResponse = await apiService.request<{content: PartnerOffer[]}>(`/mock/partner-offers/partner/${user!.id}`);
      setOffers(offersResponse.content || []);
      
      // Load inquiries
      const inquiriesResponse = await apiService.request<{content: ClientInquiry[]}>(`/mock/client-inquiries/partner/${user!.id}`);
      setInquiries(inquiriesResponse.content || []);
      
      // Load orders
      const ordersResponse = await apiService.request<{content: PartnerOrder[]}>(`/mock/partner-orders/partner/${user!.id}`);
      setOrders(ordersResponse.content || []);
      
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
    } finally {
      setIsChartsLoading(false);
    }
  };

  const processEnhancedDashboardData = (offers: PartnerOffer[], inquiries: ClientInquiry[], orders: PartnerOrder[]) => {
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
    const totalViews = offers.reduce((sum, offer) => sum + offer.viewCount, 0);
    const totalInquiries = inquiries.length;
    const conversionRate = totalViews > 0 ? (totalInquiries / totalViews) * 100 : 0;

    setDashboardData({
      monthlyRevenue,
      totalSales,
      pendingOrders,
      completedOrders,
      averageRating: 4.5, // Mock data
      totalViews,
      totalInquiries,
      conversionRate
    });
  };

  const processChartData = (offers: PartnerOffer[], orders: PartnerOrder[]) => {
    const monthlyRevenue = getPartnerMonthlyRevenue(orders, user?.id);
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

  const handleEditOffer = (offerId: number) => {
    navigate(`/partner/offers/${offerId}/edit`);
  };

  const handleDeleteOffer = async (offerId: number) => {
    if (window.confirm('Are you sure you want to delete this offer?')) {
      try {
        await apiService.request(`/partner-offers/${offerId}`, { method: 'DELETE' });
        toast.success('Offer deleted successfully');
        loadDashboardData();
      } catch (error) {
        toast.error('Failed to delete offer');
      }
    }
  };

  const handleRespondToInquiry = async (inquiryId: number, response: string) => {
    try {
      await apiService.request(`/client-inquiries/${inquiryId}/respond`, {
        method: 'PUT',
        body: JSON.stringify({ response })
      });
      toast.success('Response sent successfully');
      loadDashboardData();
    } catch (error) {
      toast.error('Failed to send response');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'APPROVED': 'bg-green-100 text-green-800',
      'REJECTED': 'bg-red-100 text-red-800',
      'SUSPENDED': 'bg-orange-100 text-orange-800',
      'NEW': 'bg-blue-100 text-blue-800',
      'VIEWED': 'bg-gray-100 text-gray-800',
      'RESPONDED': 'bg-green-100 text-green-800',
      'COMPLETED': 'bg-green-100 text-green-800',
      'CANCELLED': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatPrice = (price: number, priceType: string) => {
    if (priceType === 'FREE') return 'Free';
    if (priceType === 'QUOTE_ONLY') return 'Quote Required';
    if (priceType === 'HOURLY') return `$${price}/hour`;
    if (priceType === 'PER_SQUARE_FOOT') return `$${price}/sq ft`;
    if (priceType === 'PER_UNIT') return `$${price}/unit`;
    return `$${price}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-horizop-gold mx-auto mb-4"></div>
          <p className="text-horizop-navy">Loading partner portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-horizop-navy mb-2">
                Partner Dashboard
              </h1>
              <p className="text-horizop-navy/70">
                Welcome back, {partner?.companyName}
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => navigate('/partner-marketplace')}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                View Marketplace
              </Button>
              <Button onClick={handleCreateOffer}>
                <Plus className="h-4 w-4 mr-2" />
                Create Offer
              </Button>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="offers">Offers</TabsTrigger>
            <TabsTrigger value="inquiries">Inquiries</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Offers</p>
                      <p className="text-2xl font-bold text-horizop-navy">{stats.totalOffers}</p>
                    </div>
                    <FileText className="h-8 w-8 text-horizop-gold" />
                  </div>
                  <div className="mt-2">
                    <Badge className="bg-green-100 text-green-800">
                      {stats.activeOffers} Active
                    </Badge>
                    <Badge className="bg-yellow-100 text-yellow-800 ml-2">
                      {stats.pendingOffers} Pending
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Inquiries</p>
                      <p className="text-2xl font-bold text-horizop-navy">{stats.totalInquiries}</p>
                    </div>
                    <MessageSquare className="h-8 w-8 text-horizop-gold" />
                  </div>
                  <div className="mt-2">
                    <Badge className="bg-blue-100 text-blue-800">
                      {stats.newInquiries} New
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Orders</p>
                      <p className="text-2xl font-bold text-horizop-navy">{stats.totalOrders}</p>
                    </div>
                    <ShoppingCart className="h-8 w-8 text-horizop-gold" />
                  </div>
                  <div className="mt-2">
                    <Badge className="bg-yellow-100 text-yellow-800">
                      {stats.pendingOrders} Pending
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                      <p className="text-2xl font-bold text-horizop-navy">${stats.totalRevenue.toLocaleString()}</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-horizop-gold" />
                  </div>
                  <div className="mt-2">
                    <Badge className="bg-green-100 text-green-800">
                      ${stats.monthlyRevenue.toLocaleString()} This Month
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Clock className="h-5 w-5 mr-2" />
                    Recent Inquiries
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {inquiries.slice(0, 5).map((inquiry) => (
                      <div key={inquiry.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{inquiry.subject}</p>
                          <p className="text-sm text-gray-600">{inquiry.clientName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(inquiry.status)}>
                            {inquiry.status}
                          </Badge>
                          {inquiry.isUrgent && (
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    Recent Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{order.title}</p>
                          <p className="text-sm text-gray-600">{order.clientName}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">${order.amount.toLocaleString()}</p>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Offers Tab */}
          <TabsContent value="offers" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-horizop-navy">My Offers</h2>
              <Button onClick={handleCreateOffer}>
                <Plus className="h-4 w-4 mr-2" />
                Create New Offer
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {offers.map((offer) => (
                <Card key={offer.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg line-clamp-2">{offer.title}</CardTitle>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditOffer(offer.id)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteOffer(offer.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(offer.status)}>
                        {offer.status}
                      </Badge>
                      <Badge variant="outline">
                        {offer.category.replace('_', ' ')}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {offer.shortDescription || offer.description}
                    </p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Price:</span>
                        <span className="font-semibold">
                          {offer.price ? formatPrice(offer.price, offer.priceType || 'FIXED') : 'Contact for Price'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Views:</span>
                        <span>{offer.viewCount}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Inquiries:</span>
                        <span>{offer.inquiryCount}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => navigate(`/partner-offer/${offer.id}`)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleEditOffer(offer.id)}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Inquiries Tab */}
          <TabsContent value="inquiries" className="space-y-6">
            <h2 className="text-2xl font-bold text-horizop-navy">Client Inquiries</h2>
            
            <div className="space-y-4">
              {inquiries.map((inquiry) => (
                <Card key={inquiry.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{inquiry.subject}</h3>
                        <p className="text-gray-600">{inquiry.clientName} • {inquiry.clientEmail}</p>
                        <p className="text-sm text-gray-500">{new Date(inquiry.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(inquiry.status)}>
                          {inquiry.status}
                        </Badge>
                        {inquiry.isUrgent && (
                          <Badge className="bg-red-100 text-red-800">
                            Urgent
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-gray-700 mb-4">{inquiry.message}</p>
                    
                    {inquiry.clientPhone && (
                      <div className="flex items-center text-sm text-gray-600 mb-4">
                        <Phone className="h-4 w-4 mr-2" />
                        {inquiry.clientPhone}
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm"
                        onClick={() => {
                          const response = prompt('Enter your response:');
                          if (response) {
                            handleRespondToInquiry(inquiry.id, response);
                          }
                        }}
                      >
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Respond
                      </Button>
                      <Button variant="outline" size="sm">
                        <Mail className="h-4 w-4 mr-2" />
                        Email
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <h2 className="text-2xl font-bold text-horizop-navy">Orders</h2>
            
            <div className="space-y-4">
              {orders.map((order) => (
                <Card key={order.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{order.title}</h3>
                        <p className="text-gray-600">Order #{order.orderNumber}</p>
                        <p className="text-sm text-gray-500">{order.clientName}</p>
                        <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-horizop-navy">${order.amount.toLocaleString()}</p>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                    
                    {order.scheduledDate && (
                      <div className="flex items-center text-sm text-gray-600 mb-4">
                        <Clock className="h-4 w-4 mr-2" />
                        Scheduled: {new Date(order.scheduledDate).toLocaleString()}
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button size="sm">
                        <FileText className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                      <Button variant="outline" size="sm">
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Contact Client
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <h2 className="text-2xl font-bold text-horizop-navy">Company Profile</h2>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Company Information
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Company Name</label>
                    <p className="text-lg">{partner?.companyName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Business Type</label>
                    <p className="text-lg">{partner?.businessType}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Contact Person</label>
                    <p className="text-lg">{partner?.contactPerson}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Email</label>
                    <p className="text-lg">{partner?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Phone</label>
                    <p className="text-lg">{partner?.phoneNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Status</label>
                    <Badge className={getStatusColor(partner?.status || 'PENDING')}>
                      {partner?.status}
                    </Badge>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-600">Address</label>
                  <p className="text-lg">{partner?.address}, {partner?.city}, {partner?.state} {partner?.zipCode}, {partner?.country}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-600">Business Description</label>
                  <p className="text-lg">{partner?.businessDescription}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
};

export default EnhancedPartnerPortal;
