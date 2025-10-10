import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Package, 
  MapPin, 
  Clock, 
  CheckCircle,
  Truck,
  DollarSign,
  Calendar
} from 'lucide-react';
import { apiService } from '@/services/api';
import { toast } from 'sonner';
import Footer from '@/components/layout/Footer';

interface OrderDetails {
  id: number;
  orderNumber: string;
  status: string;
  totalAmount: number;
  orderDate: string;
  deliveryDate?: string;
  trackingNumber?: string;
  items: Array<{
    id: number;
    productName: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
}

const OrderDetails: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPartnerOrder, setIsPartnerOrder] = useState(false);

  useEffect(() => {
    if (id) {
      // Check if this is a partner order based on the URL path
      setIsPartnerOrder(location.pathname.startsWith('/partner-orders/'));
      loadOrderDetails();
    }
  }, [id, location.pathname]);

  const loadOrderDetails = async () => {
    try {
      setLoading(true);
      
      if (isPartnerOrder) {
        // Load partner order details
        try {
          const partnerOrder = await apiService.getPartnerOrderById(parseInt(id!));
          const mockOrder: OrderDetails = {
            id: partnerOrder.id,
            orderNumber: partnerOrder.orderNumber,
            status: partnerOrder.status,
            totalAmount: partnerOrder.amount,
            orderDate: partnerOrder.createdAt,
            deliveryDate: partnerOrder.completionDate,
            trackingNumber: `PARTNER-${partnerOrder.id}`,
            items: [
              {
                id: partnerOrder.offerId || 1,
                productName: partnerOrder.title || 'Partner Service',
                quantity: 1,
                price: partnerOrder.amount,
                total: partnerOrder.amount
              }
            ],
            shippingAddress: {
              street: partnerOrder.projectAddress || '123 Main St',
              city: 'Service Location',
              state: 'CA',
              zipCode: '12345',
              country: 'USA'
            }
          };
          setOrder(mockOrder);
        } catch (error) {
          console.error('Failed to load partner order:', error);
          // Fallback to mock data
          const mockOrder: OrderDetails = {
            id: parseInt(id!),
            orderNumber: `PARTNER-ORD-${id}`,
            status: 'IN_PROGRESS',
            totalAmount: 1500.00,
            orderDate: '2024-01-15T10:30:00Z',
            deliveryDate: '2024-01-25T14:30:00Z',
            trackingNumber: `PARTNER-${id}`,
            items: [
              {
                id: 1,
                productName: 'EV Charger Installation Service',
                quantity: 1,
                price: 1500.00,
                total: 1500.00
              }
            ],
            shippingAddress: {
              street: '123 Main St',
              city: 'Anytown',
              state: 'CA',
              zipCode: '12345',
              country: 'USA'
            }
          };
          setOrder(mockOrder);
        }
      } else {
        // Load store order details
        // For now, we'll use a mock response since the API might not have this endpoint
        // In a real implementation, you would call: await apiService.getOrderById(parseInt(id!));
        const mockOrder: OrderDetails = {
          id: parseInt(id!),
          orderNumber: `ORD-${id}`,
          status: 'DELIVERED',
          totalAmount: 299.99,
          orderDate: '2024-01-15T10:30:00Z',
          deliveryDate: '2024-01-20T14:30:00Z',
          trackingNumber: '1Z999AA1234567890',
          items: [
            {
              id: 1,
              productName: 'Pulsar Plus EV Charger',
              quantity: 1,
              price: 299.99,
              total: 299.99
            }
          ],
          shippingAddress: {
            street: '123 Main St',
            city: 'Anytown',
            state: 'CA',
            zipCode: '12345',
            country: 'USA'
          }
        };
        setOrder(mockOrder);
      }
    } catch (error) {
      console.error('Failed to load order details:', error);
      toast.error('Failed to load order details');
      navigate('/profile');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'PROCESSING': 'bg-blue-100 text-blue-800',
      'SHIPPED': 'bg-purple-100 text-purple-800',
      'DELIVERED': 'bg-green-100 text-green-800',
      'CANCELLED': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="h-4 w-4" />;
      case 'PROCESSING':
        return <Package className="h-4 w-4" />;
      case 'SHIPPED':
        return <Truck className="h-4 w-4" />;
      case 'DELIVERED':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-horizop-gold mx-auto mb-4"></div>
          <p className="text-horizop-navy">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-horizop-navy mb-4">Order Not Found</h1>
          <p className="text-horizop-navy/70 mb-6">The order you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/profile')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Profile
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="outline" 
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Profile
            </Button>
          </div>
          <h1 className="text-3xl font-bold text-horizop-navy mb-2">
            {isPartnerOrder ? 'Partner Order Details' : 'Order Details'}
          </h1>
          <p className="text-horizop-navy/70">Order #{order.orderNumber}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Order Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-4">
                  <Badge className={getStatusColor(order.status)}>
                    {getStatusIcon(order.status)}
                    <span className="ml-1">{order.status}</span>
                  </Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span><strong>Order Date:</strong> {new Date(order.orderDate).toLocaleDateString()}</span>
                  </div>
                  {order.deliveryDate && (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-gray-500" />
                      <span><strong>Delivery Date:</strong> {new Date(order.deliveryDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  {order.trackingNumber && (
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-gray-500" />
                      <span><strong>Tracking:</strong> {order.trackingNumber}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle>Order Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-medium">{item.productName}</h3>
                        <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">${item.price.toFixed(2)}</p>
                        <p className="text-sm text-gray-600">Total: ${item.total.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm">
                  <p>{order.shippingAddress.street}</p>
                  <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                  <p>{order.shippingAddress.country}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${order.totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>Free</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span>${order.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default OrderDetails;
