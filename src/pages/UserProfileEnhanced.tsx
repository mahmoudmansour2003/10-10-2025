import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  User, 
  ShoppingBag, 
  Package, 
  Bell, 
  Edit,
  MapPin,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Eye,
  Download,
  Star,
  MessageSquare,
  Building2
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { apiService } from '@/services/api';
import Footer from '@/components/layout/Footer';

interface StorePurchase {
  id: number;
  orderNumber: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
  status: string;
  orderDate: string;
  deliveryDate?: string;
  trackingNumber?: string;
  product: {
    id: number;
    name: string;
    image: string;
    category: string;
  };
}

interface PartnerOrder {
  id: number;
  orderNumber: string;
  title: string;
  description: string;
  amount: number;
  status: string;
  createdAt: string;
  scheduledDate?: string;
  completionDate?: string;
  projectAddress?: string;
  clientNotes?: string;
  partnerNotes?: string;
  partner: {
    id: number;
    companyName: string;
    email: string;
    phoneNumber: string;
    address: string;
    contactPerson: string;
    businessType: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  offer: {
    id: number;
    title: string;
  };
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

const UserProfileEnhanced: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { notifications, markAsRead, unreadCount, refreshNotifications } = useNotifications();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [storePurchases, setStorePurchases] = useState<StorePurchase[]>([]);
  const [partnerOrders, setPartnerOrders] = useState<PartnerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingPurchases, setLoadingPurchases] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<PartnerOrder | null>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const loadStorePurchases = async () => {
    try {
      setLoadingPurchases(true);
      // Fetch real store purchases for the user
      const orders = await apiService.getUserOrders(user!.id!);
      
      // Transform orders to store purchases format
      const purchases: StorePurchase[] = orders.map(order => ({
        id: order.id!,
        orderNumber: `ST-${order.id!.toString().padStart(6, '0')}`,
        productName: order.orderItems?.[0]?.product?.name || 'Unknown Product',
        quantity: order.orderItems?.[0]?.quantity || 1,
        price: order.orderItems?.[0]?.price || 0,
        total: order.totalAmount,
        status: order.status,
        orderDate: order.createdAt,
        deliveryDate: order.status === 'DELIVERED' ? order.updatedAt : undefined,
        trackingNumber: order.trackingNumber,
        product: {
          id: order.orderItems?.[0]?.product?.id || 0,
          name: order.orderItems?.[0]?.product?.name || 'Unknown Product',
          image: order.orderItems?.[0]?.product?.image || '/placeholder.svg',
          category: order.orderItems?.[0]?.product?.productType || 'Unknown'
        }
      }));
      
      setStorePurchases(purchases);
    } catch (error) {
      console.error('Error loading store purchases:', error);
      toast.error('Failed to load store purchases', { description: 'Please try again later' });
      // Fallback to empty array on error
      setStorePurchases([]);
    } finally {
      setLoadingPurchases(false);
    }
  };

  const loadPartnerOrders = async () => {
    try {
      setLoadingOrders(true);
      // Fetch real partner orders for the user
      const response = await apiService.getClientPartnerOrders(user!.id!, 0, 50);
      const ordersData = (response as any).content || response || [];
      
      // Transform partner orders to the expected format
      const orders: PartnerOrder[] = ordersData.map((order: any) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        title: order.title,
        description: order.description,
        amount: order.amount,
        status: order.status,
        createdAt: order.createdAt,
        scheduledDate: order.scheduledDate,
        completionDate: order.completionDate,
        projectAddress: order.projectAddress,
        clientNotes: order.clientNotes,
        partnerNotes: order.partnerNotes,
        partner: {
          id: order.partner?.id || 0,
          companyName: order.partner?.companyName || 'Unknown Partner',
          email: order.partner?.email || '',
          phoneNumber: order.partner?.phoneNumber || '',
          address: order.partner?.address || '',
          contactPerson: order.partner?.contactPerson || '',
          businessType: order.partner?.businessType || '',
          city: order.partner?.city || '',
          state: order.partner?.state || '',
          zipCode: order.partner?.zipCode || '',
          country: order.partner?.country || ''
        },
        offer: {
          id: order.offer?.id || 0,
          title: order.offer?.title || 'Unknown Offer'
        }
      }));
      
      setPartnerOrders(orders);
    } catch (error) {
      console.error('Error loading partner orders:', error);
      toast.error('Failed to load partner orders', { description: 'Please try again later' });
      // Fallback to empty array on error
      setPartnerOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  const loadUserData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadStorePurchases(),
        loadPartnerOrders()
      ]);
    } catch (error) {
      console.error('Error loading user data:', error);
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadUserData();
  }, [user, navigate]);

  // Handle tab parameter from URL
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['overview', 'purchases', 'orders', 'notifications'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'PENDING': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'CONFIRMED': 'bg-blue-100 text-blue-800 border-blue-200',
      'IN_PROGRESS': 'bg-purple-100 text-purple-800 border-purple-200',
      'ON_HOLD': 'bg-orange-100 text-orange-800 border-orange-200',
      'COMPLETED': 'bg-green-100 text-green-800 border-green-200',
      'CANCELLED': 'bg-red-100 text-red-800 border-red-200',
      'DELIVERED': 'bg-green-100 text-green-800 border-green-200',
      'SHIPPED': 'bg-blue-100 text-blue-800 border-blue-200',
      'PROCESSING': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'NEW': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'VIEWED': 'bg-blue-100 text-blue-800 border-blue-200',
      'RESPONDED': 'bg-green-100 text-green-800 border-green-200',
      'QUOTED': 'bg-purple-100 text-purple-800 border-purple-200',
      'APPROVED': 'bg-green-100 text-green-800 border-green-200',
      'REJECTED': 'bg-red-100 text-red-800 border-red-200',
      'SUSPENDED': 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
      case 'DELIVERED':
      case 'APPROVED':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'CANCELLED':
      case 'REJECTED':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'IN_PROGRESS':
      case 'SHIPPED':
      case 'PROCESSING':
        return <Clock className="h-4 w-4 text-blue-600" />;
      case 'PENDING':
      case 'NEW':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'ON_HOLD':
        return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      case 'SUSPENDED':
        return <AlertTriangle className="h-4 w-4 text-gray-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-600" />;
    }
  };

  // Button handlers
  const handleViewOrderDetails = (orderId: number, orderType: 'store' | 'partner') => {
    if (orderType === 'store') {
      // Navigate to order details page
      navigate(`/orders/${orderId}`);
    } else {
      // Show partner order details in modal
      const order = partnerOrders.find(o => o.id === orderId);
      if (order) {
        setSelectedOrder(order);
        setShowOrderModal(true);
      }
    }
  };

  const closeOrderModal = () => {
    setShowOrderModal(false);
    setSelectedOrder(null);
  };

  const handleContactPartner = async (partner: any) => {
    console.log('Partner data received:', partner); // Debug log
    
    if (!partner) {
      toast.error('Partner information not available', { description: 'Unable to contact partner at this time' });
      return;
    }

    // Check if we have any contact information - try multiple possible field names
    const email = partner.email || partner.emailAddress || partner.contactEmail || '';
    const phone = partner.phoneNumber || partner.phone || partner.contactPhone || '';
    const companyName = partner.companyName || partner.company || partner.name || 'Unknown Partner';
    
    const hasEmail = email && email.trim() !== '';
    const hasPhone = phone && phone.trim() !== '';
    
    console.log('Contact info found:', { email, phone, hasEmail, hasPhone }); // Debug log
    
    if (!hasEmail && !hasPhone) {
      // Try to fetch partner details from the marketplace
      toast.info('Fetching partner contact information...', { 
        description: 'Looking up contact details for this partner...' 
      });
      
      // Try to get partner details from the marketplace
      try {
        const partnerDetails = await apiService.getPartnerByUserId(partner.id || 0);
        if (partnerDetails && (partnerDetails.email || partnerDetails.phoneNumber)) {
          // Update the partner data with the fetched details
          const updatedPartner = {
            ...partner,
            email: partnerDetails.email || partner.email,
            phoneNumber: partnerDetails.phoneNumber || partner.phoneNumber,
            companyName: partnerDetails.companyName || partner.companyName
          };
          
          // Retry with updated partner data
          handleContactPartner(updatedPartner);
          return;
        }
      } catch (error) {
        console.log('Could not fetch additional partner details:', error);
      }
      
      // Provide alternative contact methods
      toast.warning('Direct contact information not available', { 
        description: `Contact information for ${companyName} is not available. You can try contacting them through the partner marketplace or contact our support team for assistance.` 
      });
      
      // Offer to open partner marketplace
      setTimeout(() => {
        if (confirm(`Would you like to browse the partner marketplace to find contact information for ${companyName}?`)) {
          navigate('/partner-marketplace');
        }
      }, 2000);
      
      return;
    }

    // If we have email, open email client
    if (hasEmail) {
      const subject = encodeURIComponent(`Regarding Order - ${companyName}`);
      const body = encodeURIComponent(`Hello,\n\nI would like to discuss my order with your company.\n\nPlease let me know when would be a good time to speak.\n\nThank you,\n${user?.firstName || 'Customer'}`);
      
      const mailtoLink = `mailto:${email}?subject=${subject}&body=${body}`;
      
      try {
        window.open(mailtoLink, '_blank');
        toast.success('Email client opened', { 
          description: `Opening email to ${companyName}` 
        });
      } catch (error) {
        console.error('Failed to open email client:', error);
        toast.error('Failed to open email client', { 
          description: 'Please copy the email address and contact them manually' 
        });
        
        // Fallback: show email address for manual copying
        navigator.clipboard.writeText(email).then(() => {
          toast.info('Email copied to clipboard', { 
            description: `Email address ${email} has been copied to your clipboard` 
          });
        }).catch(() => {
          toast.info('Partner email', { 
            description: `Email: ${email}` 
          });
        });
      }
    } else if (hasPhone) {
      // If we only have phone, try to open phone app or copy to clipboard
      try {
        // Try to open phone app first
        window.open(`tel:${phone}`, '_self');
        toast.success('Opening phone app', { 
          description: `Calling ${companyName} at ${phone}` 
        });
      } catch (error) {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(phone).then(() => {
          toast.success('Phone number copied', { 
            description: `Phone number ${phone} has been copied to your clipboard` 
          });
        }).catch(() => {
          toast.info('Partner phone', { 
            description: `Phone: ${phone}` 
          });
        });
      }
    }
  };

  const handleDownloadInvoice = async (orderId: number) => {
    try {
      // Show loading state
      toast.info('Preparing invoice download...', { description: 'Please wait while we generate your invoice' });
      
      const blob = await apiService.downloadInvoice(orderId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${orderId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Invoice downloaded successfully', { description: 'Your invoice has been saved to your downloads folder' });
    } catch (error: any) {
      console.error('Error downloading invoice:', error);
      
      // Provide specific error messages based on the error
      if (error.message.includes('not found')) {
        toast.error('Invoice not available', { description: 'This order does not have an invoice yet. Please contact support if you need assistance.' });
      } else if (error.message.includes('Authentication')) {
        toast.error('Authentication required', { description: 'Please log in again to download your invoice' });
      } else if (error.message.includes('permission')) {
        toast.error('Access denied', { description: 'You do not have permission to download this invoice' });
      } else {
        // Fallback to mock invoice generation
        toast.warning('Using fallback invoice', { description: 'Generating a sample invoice for demonstration purposes' });
        
        try {
          // Generate a mock invoice using the export utility
          const mockInvoiceData = {
            orderNumber: `ORD-${orderId}`,
            customerName: user?.firstName ? `${user.firstName} ${user.lastName}` : 'Customer',
            items: [
              { name: 'EV Charging Product', quantity: 1, price: 299.99 }
            ],
            subtotal: 299.99,
            shipping: 0,
            finalTotal: 299.99
          };
          
          // Import the export utility dynamically to avoid circular dependencies
          const { exportInvoicePDF } = await import('@/utils/exportUtils');
          exportInvoicePDF(mockInvoiceData);
          
          toast.success('Sample invoice generated', { description: 'A sample invoice has been created for demonstration' });
        } catch (fallbackError) {
          console.error('Fallback invoice generation failed:', fallbackError);
          toast.error('Failed to generate invoice', { description: 'Please contact support for assistance' });
        }
      }
    }
  };

  const handleRefreshData = async () => {
    try {
      setLoading(true);
      await loadUserData();
      // Also refresh notifications
      if (refreshNotifications) {
        refreshNotifications();
      }
      toast.success('Data refreshed', { description: 'Your dashboard data has been updated' });
    } catch (error) {
      console.error('Error refreshing data:', error);
      toast.error('Failed to refresh data', { description: 'Please try again later' });
    } finally {
      setLoading(false);
    }
  };


  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      if (user?.id) {
        loadUserData();
      }
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
  }, [user?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-horizop-gold mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadUserData}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 bg-horizop-gold rounded-full flex items-center justify-center">
                <User className="h-8 w-8 text-horizop-navy" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-horizop-navy">
                  {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-gray-600">{user?.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="bg-horizop-gold/20 text-horizop-navy">
                    Customer
                  </Badge>
                  {unreadCount > 0 && (
                    <Badge variant="destructive" className="bg-red-500">
                      {unreadCount} notifications
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={handleRefreshData}>
                <Clock className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button onClick={() => navigate('/edit-profile')}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="purchases">Store Purchases</TabsTrigger>
            <TabsTrigger value="orders">Partner Orders</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Quick Stats */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4" />
                    Store Purchases
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-horizop-navy">{storePurchases.length}</div>
                  <p className="text-xs text-gray-500">Total orders</p>
                  <div className="mt-2">
                    <p className="text-xs text-green-600">
                      {storePurchases.filter(p => p.status === 'DELIVERED').length} Delivered
                    </p>
                    <p className="text-xs text-blue-600">
                      {storePurchases.filter(p => p.status === 'SHIPPED').length} Shipped
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Partner Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-horizop-navy">{partnerOrders.length}</div>
                  <p className="text-xs text-gray-500">Service requests</p>
                  <div className="mt-2">
                    <p className="text-xs text-green-600">
                      {partnerOrders.filter(o => o.status === 'COMPLETED').length} Completed
                    </p>
                    <p className="text-xs text-yellow-600">
                      {partnerOrders.filter(o => o.status === 'PENDING').length} Pending
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                    <Bell className="h-4 w-4" />
                    Notifications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-horizop-navy">{unreadCount}</div>
                  <p className="text-xs text-gray-500">Unread messages</p>
                  <div className="mt-2">
                    <p className="text-xs text-gray-500">
                      {notifications.length} Total
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Total Spent
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-horizop-navy">
                    ${(storePurchases.reduce((sum, p) => sum + p.total, 0) + 
                       partnerOrders.reduce((sum, o) => sum + (o.amount || 0), 0)).toFixed(2)}
                  </div>
                  <p className="text-xs text-gray-500">All time</p>
                  <div className="mt-2">
                    <p className="text-xs text-green-600">
                      Store: ${storePurchases.reduce((sum, p) => sum + p.total, 0).toFixed(2)}
                    </p>
                    <p className="text-xs text-blue-600">
                      Services: ${partnerOrders.reduce((sum, o) => sum + (o.amount || 0), 0).toFixed(2)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center gap-2"
                    onClick={() => navigate('/store')}
                  >
                    <ShoppingBag className="h-6 w-6" />
                    <span className="text-sm">Browse Store</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center gap-2"
                    onClick={() => navigate('/partner-marketplace')}
                  >
                    <Building2 className="h-6 w-6" />
                    <span className="text-sm">Find Partners</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center gap-2"
                    onClick={() => navigate('/quote-request')}
                  >
                    <MessageSquare className="h-6 w-6" />
                    <span className="text-sm">Get Quote</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center gap-2"
                    onClick={() => navigate('/support')}
                  >
                    <Bell className="h-6 w-6" />
                    <span className="text-sm">Support</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[...storePurchases, ...partnerOrders].length > 0 ? (
                    [...storePurchases, ...partnerOrders]
                      .sort((a, b) => {
                        const dateA = 'createdAt' in a ? a.createdAt : a.orderDate;
                        const dateB = 'createdAt' in b ? b.createdAt : b.orderDate;
                        return new Date(dateB).getTime() - new Date(dateA).getTime();
                      })
                      .slice(0, 5)
                      .map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            {getStatusIcon(item.status)}
                            <div>
                              <p className="font-medium text-sm">
                                {'productName' in item ? item.productName : item.title}
                              </p>
                              <p className="text-xs text-gray-500">
                                {new Date('createdAt' in item ? item.createdAt : item.orderDate).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <Badge className={`${getStatusColor(item.status)} border`}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(item.status)}
                              {item.status}
                            </div>
                          </Badge>
                        </div>
                      ))
                  ) : (
                    <div className="text-center py-8">
                      <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No recent activity</p>
                      <p className="text-sm text-gray-400">Your orders and inquiries will appear here</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Store Purchases Tab */}
          <TabsContent value="purchases" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-horizop-navy">Store Purchase History</h2>
              <Button onClick={() => navigate('/store')}>
                <ShoppingBag className="h-4 w-4 mr-2" />
                Continue Shopping
              </Button>
            </div>

            <div className="space-y-4">
              {loadingPurchases ? (
                <Card className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-horizop-gold mx-auto mb-4"></div>
                  <p className="text-gray-500">Loading store purchases...</p>
                </Card>
              ) : (
                <>
                  {storePurchases.map((purchase) => (
                    <Card key={purchase.id} className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg">{purchase.productName}</h3>
                            <Badge className={`${getStatusColor(purchase.status)} border`}>
                              <div className="flex items-center gap-1">
                                {getStatusIcon(purchase.status)}
                                {purchase.status}
                              </div>
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-500 space-y-1">
                            <p><strong>Order #:</strong> {purchase.orderNumber}</p>
                            <p><strong>Quantity:</strong> {purchase.quantity}</p>
                            <p><strong>Price:</strong> ${purchase.price.toFixed(2)} each</p>
                            <p><strong>Total:</strong> ${purchase.total.toFixed(2)}</p>
                            <p><strong>Order Date:</strong> {new Date(purchase.orderDate).toLocaleDateString()}</p>
                            {purchase.deliveryDate && (
                              <p><strong>Delivery Date:</strong> {new Date(purchase.deliveryDate).toLocaleDateString()}</p>
                            )}
                            {purchase.trackingNumber && (
                              <p><strong>Tracking #:</strong> {purchase.trackingNumber}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleViewOrderDetails(purchase.id, 'store')}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDownloadInvoice(purchase.id)}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Invoice
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}

                  {storePurchases.length === 0 && (
                    <Card className="p-8 text-center">
                      <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500 mb-4">No store purchases yet</p>
                      <Button onClick={() => navigate('/store')}>
                        Start Shopping
                      </Button>
                    </Card>
                  )}
                </>
              )}
            </div>
          </TabsContent>

          {/* Partner Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-horizop-navy">Partner Orders</h2>
              <Button onClick={() => navigate('/partner-marketplace')}>
                <Building2 className="h-4 w-4 mr-2" />
                Browse Partners
              </Button>
            </div>

            <div className="space-y-4">
              {loadingOrders ? (
                <Card className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-horizop-gold mx-auto mb-4"></div>
                  <p className="text-gray-500">Loading partner orders...</p>
                </Card>
              ) : (
                <>
                  {partnerOrders.map((order) => (
                    <Card key={order.id} className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg">{order.title}</h3>
                            <Badge className={`${getStatusColor(order.status)} border`}>
                              <div className="flex items-center gap-1">
                                {getStatusIcon(order.status)}
                                {order.status}
                              </div>
                            </Badge>
                          </div>
                          <p className="text-gray-600 mb-3">{order.description}</p>
                          <div className="text-sm text-gray-500 space-y-1">
                            <p><strong>Order #:</strong> {order.orderNumber}</p>
                            <p><strong>Amount:</strong> ${order.amount?.toFixed(2) || 'TBD'}</p>
                            <p><strong>Partner:</strong> {order.partner?.companyName}</p>
                            <p><strong>Created:</strong> {new Date(order.createdAt).toLocaleDateString()}</p>
                            {order.projectAddress && (
                              <p><strong>Project Address:</strong> {order.projectAddress}</p>
                            )}
                            {order.clientNotes && (
                              <p><strong>Your Notes:</strong> {order.clientNotes}</p>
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
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleContactPartner(order.partner)}
                          >
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Contact Partner
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleViewOrderDetails(order.id, 'partner')}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}

                  {partnerOrders.length === 0 && (
                    <Card className="p-8 text-center">
                      <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500 mb-4">No partner orders yet</p>
                      <Button onClick={() => navigate('/partner-marketplace')}>
                        Browse Partner Services
                      </Button>
                    </Card>
                  )}
                </>
              )}
            </div>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-horizop-navy">Notifications</h2>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleRefreshData}>
                  <Clock className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
                <Button variant="outline" onClick={() => markAsRead('all')}>
                  Mark All as Read
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              {notifications.map((notification) => (
                <Card key={notification.id} className={`p-4 ${!notification.read ? 'bg-blue-50 border-blue-200' : ''}`}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{notification.title}</h3>
                        {!notification.read && (
                          <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                        )}
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${
                            notification.type === 'success' ? 'text-green-600 border-green-200' :
                            notification.type === 'error' ? 'text-red-600 border-red-200' :
                            notification.type === 'warning' ? 'text-yellow-600 border-yellow-200' :
                            'text-blue-600 border-blue-200'
                          }`}
                        >
                          {notification.type.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{notification.message}</p>
                      <p className="text-xs text-gray-500">
                        {notification.timestamp ? 
                          `${notification.timestamp.toLocaleDateString()} at ${notification.timestamp.toLocaleTimeString()}` :
                          'Just now'
                        }
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {!notification.read && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => markAsRead(notification.id)}
                        >
                          Mark as Read
                        </Button>
                      )}
                      {notification.actionUrl && (
                        <Button 
                          size="sm" 
                          onClick={() => {
                            if (notification.actionUrl.startsWith('/orders/')) {
                              navigate(notification.actionUrl);
                            } else if (notification.actionUrl.startsWith('/partner-orders/')) {
                              navigate(notification.actionUrl);
                            } else {
                              navigate(notification.actionUrl);
                            }
                          }}
                        >
                          View
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}

              {notifications.length === 0 && (
                <Card className="p-8 text-center">
                  <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">No notifications yet</p>
                  <Button variant="outline" onClick={handleRefreshData}>
                    <Clock className="h-4 w-4 mr-2" />
                    Refresh Notifications
                  </Button>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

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
                  <p><strong>Amount:</strong> ${selectedOrder.amount?.toFixed(2) || 'TBD'}</p>
                  <p><strong>Created:</strong> {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-700">Partner Information</h3>
                  <p><strong>Company:</strong> {selectedOrder.partner?.companyName}</p>
                  <p><strong>Contact Person:</strong> {selectedOrder.partner?.contactPerson}</p>
                  <p><strong>Email:</strong> {selectedOrder.partner?.email}</p>
                  <p><strong>Phone:</strong> {selectedOrder.partner?.phoneNumber}</p>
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
              
              {selectedOrder.clientNotes && (
                <div>
                  <h3 className="font-semibold text-gray-700">Your Notes</h3>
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
              <Button 
                variant="outline" 
                onClick={() => handleContactPartner(selectedOrder.partner)}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Contact Partner
              </Button>
              <Button variant="outline" onClick={closeOrderModal}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default UserProfileEnhanced;
