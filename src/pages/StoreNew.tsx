import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiService, Reservation, Comment, Product as ApiProduct } from '@/services/api';
import { toast } from 'sonner';
import { Search, Calendar, MapPin, User, Mail, Phone, Building, ShoppingCart, BarChart3, Eye, Plus, Minus, MessageSquare, Star, Trash2 } from 'lucide-react';
import PurchaseFlow from '@/components/PurchaseFlow';
import ProductComparison from '@/components/ProductComparison';
import OrderTracking from '@/components/OrderTracking';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  features: string[];
  tag: string;
  productType: string;
  path: string;
}

const StoreNew: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToCart, getCartCount, isCartEmpty } = useCart();
  const { user } = useAuth();

  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceFilter, setPriceFilter] = useState('all');
  const [productTypeFilter, setProductTypeFilter] = useState('all');
  
  // E-commerce state
  const [isPurchaseFlowOpen, setIsPurchaseFlowOpen] = useState(false);
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [comparisonProducts, setComparisonProducts] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);

  // Comment form state
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [selectedProductForComment, setSelectedProductForComment] = useState<Product | null>(null);
  const [commentFormData, setCommentFormData] = useState({
    content: '',
    rating: 5
  });
  const [commentLoading, setCommentLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [backendProducts, setBackendProducts] = useState<Product[]>([]);
  
  // Admin delete state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Handle URL filter parameter
  useEffect(() => {
    const filterParam = searchParams.get('filter');
    if (filterParam === 'accessories') {
      setProductTypeFilter('ACCESSORY');
    }
  }, [searchParams]);

  // Load products from backend store catalog
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const products = await apiService.getAvailableProductsForPurchase();
      console.log('Loaded products from backend:', products);
      
      // Determine backend origin (strip trailing /api)
      const apiBase = (import.meta as any)?.env?.VITE_API_BASE_URL ?? 'http://localhost:8082/api';
      const backendOrigin = String(apiBase).replace(/\/?api\/?$/, '');
      
      const mapped: Product[] = (products as ApiProduct[]).map(p => {
        const rawImage = (p as any).image as string | undefined;
        console.log('Raw image for product', p.name, ':', rawImage);
        
        const resolvedImage = rawImage
          ? (rawImage.startsWith('/uploads/') ? `${backendOrigin}${rawImage}` : rawImage)
          : '/images/placeholder.jpg';
        
        console.log('Resolved image for product', p.name, ':', resolvedImage);
        
        return {
          id: String(p.id ?? p.name),
          name: p.name,
          price: Number(p.price || 0),
          image: resolvedImage,
          description: p.description || '',
          features: (typeof (p as any).features === 'string' && (p as any).features
            ? String((p as any).features).split(/\s*,\s*|\n+/).filter(Boolean)
            : []),
          tag: (p as any).tag || 'HOME',
          productType: (p as any).productType || 'ACCESSORY',
          path: (p as any).path || '/store'
        };
      });
      
      console.log('Mapped products with resolved images:', mapped);
      setBackendProducts(mapped);
    } catch (e) {
      console.error('Failed to load products:', e);
      // Silent fail, keep static list
    } finally {
      setLoading(false);
    }
  };

  const [smartPlugExpanded, setSmartPlugExpanded] = useState(false);
  const [fastPlugExpanded, setFastPlugExpanded] = useState(false);
  const [mobileChargerExpanded, setMobileChargerExpanded] = useState(false);
  const [isReservationDialogOpen, setIsReservationDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [reservationForm, setReservationForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    companyName: '',
    deliveryAddress: '',
    requestedDeliveryDate: '',
    specialRequirements: ''
  });

  const accessoriesData: Product[] = [
    {
      id: 'ev-charger-cable1',
      name: t('store.cable1Name'),
      image: '/images/EV_Charger_Cable1.png',
      price: 199.99,
      description: 'High-quality Type 2 charging cable with enhanced durability and safety features.',
      features: [
        t('store.cable1Feat1'),
        t('store.cable1Feat2'),
        t('store.cable1Feat3'),
        t('store.cable1Feat4')
      ],
      tag: 'ACCESSORY',
      productType: 'ACCESSORY',
      path: '/store?filter=accessories'
    },
    {
      id: 'ev-charger-cable2',
      name: t('store.cable2Name'),
      image: '/images/EV_Charger_Cable2.png',
      price: 249.99,
      description: 'Professional-grade charging cable designed for commercial installations.',
      features: [
        t('store.cable2Feat1'),
        t('store.cable2Feat2'),
        t('store.cable2Feat3'),
        t('store.cable2Feat4')
      ],
      tag: 'ACCESSORY',
      productType: 'ACCESSORY',
      path: '/store?filter=accessories'
    },
    {
      id: 'ev-charger-cable3',
      name: t('store.cable3Name'),
      image: '/images/EV_Charger_Cable3.png',
      price: 299.99,
      description: 'Ultra-fast charging cable optimized for high-power charging stations.',
      features: [
        t('store.cable3Feat1'),
        t('store.cable3Feat2'),
        t('store.cable3Feat3'),
        t('store.cable3Feat4')
      ],
      tag: 'ACCESSORY',
      productType: 'ACCESSORY',
      path: '/store?filter=accessories'
    },
    {
      id: 'ev-charger-cable4',
      name: t('store.cable4Name'),
      image: '/images/EV_Charger_Cable4.png',
      price: 279.99,
      description: 'Compact and lightweight charging cable perfect for portable use.',
      features: [
        t('store.cable4Feat1'),
        t('store.cable4Feat2'),
        t('store.cable4Feat3'),
        t('store.cable4Feat4')
      ],
      tag: 'ACCESSORY',
      productType: 'ACCESSORY',
      path: '/store?filter=accessories'
    },
  ];

  const mainProducts: Product[] = [
    {
      id: 'smart-plug',
      name: t('store.smartPlugTitle'),
      price: 649,
      image: '/images/11kw borne de recharger.png',
      description: t('store.smartPlugDescription'),
      features: [
        'Contactless RFID payment',
        'Mobile app monitoring',
        'Front LED status bar',
        'Solar PV compatible',
        'Bidirectional charging support',
        '3-year warranty'
      ],
      tag: 'HOME',
      productType: 'SMART_PLUG',
      path: '/smartplug'
    },
    {
      id: 'fast-plug',
      name: t('store.fastPlugTitle'),
      price: 12999,
      image: '/images/EV_Charger15.png',
      description: t('store.fastPlugDescription'),
      features: [
        'Up to 350kW DC charging',
        'Modular design',
        '14" vandal-resistant touchscreen',
        'Integrated RFID payment',
        'Master-Satellite configurations',
        'Scalable architecture'
      ],
      tag: 'BUSINESS',
      productType: 'FAST_PLUG',
      path: '/fastplug'
    },
    {
      id: 'mobile-charger',
      name: t('store.mobileChargerTitle'),
      price: 899.99,
      image: '/images/EV_Charger1.png',
      description: t('store.mobileChargerDescription'),
      features: [
        '7kW charging capacity',
        'Weatherproof design',
        '5-10m durable cable',
        'Type 2 connectors',
        'Adjustable current (6A-32A)',
        'Smart scheduling',
        'Remote monitoring'
      ],
      tag: 'MOBILE',
      productType: 'MOBILE_CHARGER',
      path: '/mobile-charger'
    }
  ];

  // Deduplicate: keep originals; filter backend items that collide by path (or name fallback)
  const staticList = [...mainProducts, ...accessoriesData];
  const staticKeys = new Set(
    staticList.map(p => (p.path?.toLowerCase() || p.name.toLowerCase()))
  );
  const backendFiltered = backendProducts.filter(p => {
    const key = (p.path?.toLowerCase() || p.name.toLowerCase());
    return !staticKeys.has(key);
  });
  
  const allProducts = [...staticList, ...backendFiltered];

  const handleAddToCart = (product: Product) => {
    if (!user) {
      toast.error('Please log in to add items to cart');
      navigate('/login');
      return;
    }
    
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      productId: parseInt(product.id.replace(/\D/g, '') || '1')
    }, 1);
    toast.success(`${product.name} added to cart`);
  };

  const handleBuyNow = (product: Product) => {
    if (!user) {
      toast.error('Please log in to purchase items');
      navigate('/login');
      return;
    }
    
    // Add to cart first
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      productId: parseInt(product.id.replace(/\D/g, '') || '1')
    }, 1);
    
    // Open purchase flow
    setIsPurchaseFlowOpen(true);
  };

  const handleCompare = (product: Product) => {
    if (selectedProducts.find(p => p.id === product.id)) {
      toast.error('Product is already in comparison');
      return;
    }
    
    if (selectedProducts.length >= 4) {
      toast.error('You can only compare up to 4 products at a time');
      return;
    }
    
    setSelectedProducts([...selectedProducts, product]);
    toast.success(`${product.name} added to comparison`);
  };

  const openComparison = () => {
    if (selectedProducts.length === 0) {
      toast.error('No products selected for comparison');
      return;
    }
    setComparisonProducts(selectedProducts);
    setIsComparisonOpen(true);
  };

  const handleReserveProduct = (product: any) => {
    setSelectedProduct(product);
    setIsReservationDialogOpen(true);
  };

  const handleReservationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    setLoading(true);
    try {
      const reservationData: Reservation = {
        firstName: reservationForm.firstName,
        lastName: reservationForm.lastName,
        email: reservationForm.email,
        phoneNumber: reservationForm.phoneNumber,
        companyName: reservationForm.companyName,
        productName: selectedProduct.name,
        productType: selectedProduct.productType,
        estimatedPrice: selectedProduct.price,
        deliveryAddress: reservationForm.deliveryAddress,
        requestedDeliveryDate: reservationForm.requestedDeliveryDate,
        specialRequirements: reservationForm.specialRequirements,
        notes: reservationForm.specialRequirements
      };

      await apiService.createReservation(reservationData);
      toast.success('Reservation submitted successfully!');
      setIsReservationDialogOpen(false);
      setReservationForm({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        companyName: '',
        deliveryAddress: '',
        requestedDeliveryDate: '',
        specialRequirements: ''
      });
    } catch (error) {
      console.error('Failed to submit reservation:', error);
      toast.error('Failed to submit reservation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Comment form handlers
  const handleCommentInputChange = (field: string, value: string | number) => {
    setCommentFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !selectedProductForComment) {
      toast.error('Please log in to submit a comment');
      navigate('/login');
      return;
    }

    setCommentLoading(true);
    try {
      // Map frontend string IDs to backend numeric IDs
      const productIdMapping: { [key: string]: number } = {
        'smartplug': 1,
        'fast-plug': 2,
        'mobile-charger': 3,
        'ev-charger-cable1': 4,
        'ev-charger-cable2': 5,
        'ev-charger-cable3': 6,
        'ev-charger-cable4': 7,
        'ev-charger1': 8,
        'ev-charger2': 9,
        'ev-charger3': 10,
        'ev-charger4': 11,
        'ev-charger5': 12,
        'ev-charger6': 13
      };

      const numericProductId = productIdMapping[selectedProductForComment.id];
      if (!numericProductId) {
        toast.error('Product not found');
        return;
      }

      const commentData = {
        userId: user.id,
        productId: numericProductId,
        content: commentFormData.content,
        rating: commentFormData.rating
      };

      console.log('Sending comment data:', commentData);
      console.log('User ID:', user.id);
      console.log('Product ID (mapped):', numericProductId);
      console.log('Original Product ID:', selectedProductForComment.id);
      console.log('Content:', commentFormData.content);
      console.log('Rating:', commentFormData.rating);

      await apiService.createComment(commentData);
      toast.success('Comment submitted successfully!');
      setShowCommentForm(false);
      setCommentFormData({
        content: '',
        rating: 5
      });
      setSelectedProductForComment(null);
    } catch (error: any) {
      console.error('Failed to submit comment:', error);
      toast.error(error.message || 'Failed to submit comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleAddComment = (product: Product) => {
    if (!user) {
      toast.error('Please log in to add a comment');
      navigate('/login');
      return;
    }
    setSelectedProductForComment(product);
    setShowCommentForm(true);
  };

  // Admin delete handlers
  const handleDeleteProduct = (product: Product) => {
    if (!user || user.role !== 'ADMIN') {
      toast.error('Only administrators can delete products');
      return;
    }
    setProductToDelete(product);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;

    setDeleteLoading(true);
    try {
      let productId: number;
      
      // Map frontend string IDs to backend numeric IDs for static products
      const productIdMapping: { [key: string]: number } = {
        'smart-plug': 1,
        'fast-plug': 2,
        'mobile-charger': 3,
        'ev-charger-cable1': 4,
        'ev-charger-cable2': 5,
        'ev-charger-cable3': 6,
        'ev-charger-cable4': 7,
        'ev-charger1': 8,
        'ev-charger2': 9,
        'ev-charger3': 10,
        'ev-charger4': 11,
        'ev-charger5': 12,
        'ev-charger6': 13
      };

      // Check if it's a backend product with a numeric ID
      if (productToDelete.id && !isNaN(Number(productToDelete.id))) {
        // Direct numeric ID from backend
        productId = Number(productToDelete.id);
      } else if (productIdMapping[productToDelete.id]) {
        // Static product with mapped ID
        productId = productIdMapping[productToDelete.id];
      } else {
        toast.error('Cannot delete this product - ID not found');
        return;
      }

      // Delete from backend using permanent delete
      await apiService.permanentlyDeleteProduct(productId);
      toast.success(`${productToDelete.name} has been deleted successfully`);
      
      // Reload products from backend to ensure all users see the updated list
      await loadProducts();
      
      setIsDeleteDialogOpen(false);
      setProductToDelete(null);
    } catch (error: any) {
      console.error('Failed to delete product:', error);
      toast.error(error.message || 'Failed to delete product');
    } finally {
      setDeleteLoading(false);
    }
  };


  const filteredProducts = allProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = productTypeFilter === 'all' || product.productType === productTypeFilter;
    const matchesPrice = priceFilter === 'all' || 
                        (priceFilter === 'under-500' && product.price < 500) ||
                        (priceFilter === '500-1000' && product.price >= 500 && product.price <= 1000) ||
                        (priceFilter === 'over-1000' && product.price > 1000);
    
    return matchesSearch && matchesType && matchesPrice;
  });

  const renderProductCard = (product: Product) => (
    <Card key={product.id} className="group hover:shadow-lg transition-all duration-300">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <Badge variant="secondary" className="text-xs">
            {product.tag}
          </Badge>
          <div className="flex space-x-1">
            <Button
              onClick={() => handleCompare(product)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              title="Add to comparison"
            >
              <BarChart3 className="h-4 w-4" />
            </Button>
            <Button
              onClick={() => navigate(product.path)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              title="View details"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              onClick={() => handleAddComment(product)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              title="Add comment"
            >
              <MessageSquare className="h-4 w-4" />
            </Button>
            {user?.role === 'ADMIN' && (
              <Button
                onClick={() => handleDeleteProduct(product)}
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 opacity-100 text-red-600 hover:text-red-700 hover:bg-red-50"
                title="Delete product"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        <CardTitle className="text-lg font-semibold line-clamp-2">{product.name}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-48 object-cover rounded-lg mb-4 group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            console.error('Image failed to load:', product.image, 'for product:', product.name);
            (e.target as HTMLImageElement).src = '/images/placeholder.jpg';
          }}
          onLoad={() => {
            console.log('Image loaded successfully:', product.image, 'for product:', product.name);
          }}
        />
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
        <div className="space-y-3">
          <p className="text-2xl font-bold text-horizop-gold">${product.price.toFixed(2)}</p>
          <div className="flex space-x-2">
            <Button
              onClick={() => handleAddToCart(product)}
              variant="outline"
              className="flex-1 bg-horizop-gold text-horizop-navy hover:bg-horizop-gold/90"
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              Add to Cart
            </Button>
            <Button
              onClick={() => handleBuyNow(product)}
              className="flex-1 bg-horizop-navy text-white hover:bg-horizop-navy/90"
            >
              Buy Now
            </Button>
          </div>
          <Button
            onClick={() => handleReserveProduct(product)}
            variant="ghost"
            className="w-full text-horizop-gold hover:text-horizop-gold/80"
          >
            Reserve
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-horizop-ivory">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-horizop-navy to-horizop-gold text-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">{t('store.title')}</h1>
            <p className="text-xl mb-8 max-w-3xl mx-auto">{t('store.description')}</p>
            
            {/* Search and Filters */}
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white text-gray-900"
                  />
                </div>
                <Select value={productTypeFilter} onValueChange={setProductTypeFilter}>
                  <SelectTrigger className="w-full md:w-48 bg-white text-gray-900">
                    <SelectValue placeholder="Product Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Products</SelectItem>
                    <SelectItem value="SMART_PLUG">Smart Plugs</SelectItem>
                    <SelectItem value="FAST_PLUG">Fast Plugs</SelectItem>
                    <SelectItem value="MOBILE_CHARGER">Mobile Chargers</SelectItem>
                    <SelectItem value="ACCESSORY">Accessories</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={priceFilter} onValueChange={setPriceFilter}>
                  <SelectTrigger className="w-full md:w-48 bg-white text-gray-900">
                    <SelectValue placeholder="Price Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Prices</SelectItem>
                    <SelectItem value="under-500">Under $500</SelectItem>
                    <SelectItem value="500-1000">$500 - $1,000</SelectItem>
                    <SelectItem value="over-1000">Over $1,000</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* E-commerce Actions Bar */}
      <div className="bg-white border-b border-gray-200 py-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">
                {filteredProducts.length} products found
              </span>
              {selectedProducts.length > 0 && (
                <span className="text-sm text-horizop-gold">
                  {selectedProducts.length} products in comparison
                </span>
              )}
            </div>
            <div className="flex items-center space-x-4">
              {selectedProducts.length > 0 && (
                                 <Button
                   onClick={openComparison}
                   variant="outline"
                   className="border-horizop-gold text-horizop-gold hover:bg-horizop-gold hover:text-white"
                 >
                   <BarChart3 className="mr-2 h-4 w-4" />
                   Compare ({selectedProducts.length})
                 </Button>
              )}
              <Link to="/quote-request">
                <Button className="border-horizop-gold text-horizop-gold hover:bg-horizop-gold hover:text-white" variant="outline">
                  Get Quote
                </Button>
              </Link>
              <Button
                onClick={() => setIsTrackingOpen(true)}
                variant="outline"
              >
                Track Order
              </Button>
              <Link to={isCartEmpty() ? "/store" : "/cart"}>
                <Button className="bg-horizop-gold text-horizop-navy hover:bg-horizop-gold/90">
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Cart ({getCartCount()})
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container mx-auto px-4 py-8">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold text-gray-600 mb-4">No products found</h3>
            <p className="text-gray-500">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map(renderProductCard)}
          </div>
        )}
      </div>

      {/* Reservation Dialog */}
      <Dialog open={isReservationDialogOpen} onOpenChange={setIsReservationDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reserve Product</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleReservationSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={reservationForm.firstName}
                  onChange={(e) => setReservationForm({...reservationForm, firstName: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={reservationForm.lastName}
                  onChange={(e) => setReservationForm({...reservationForm, lastName: e.target.value})}
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={reservationForm.email}
                onChange={(e) => setReservationForm({...reservationForm, email: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                value={reservationForm.phoneNumber}
                onChange={(e) => setReservationForm({...reservationForm, phoneNumber: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                value={reservationForm.companyName}
                onChange={(e) => setReservationForm({...reservationForm, companyName: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="deliveryAddress">Delivery Address</Label>
              <Textarea
                id="deliveryAddress"
                value={reservationForm.deliveryAddress}
                onChange={(e) => setReservationForm({...reservationForm, deliveryAddress: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="requestedDeliveryDate">Requested Delivery Date</Label>
              <Input
                id="requestedDeliveryDate"
                type="date"
                value={reservationForm.requestedDeliveryDate}
                onChange={(e) => setReservationForm({...reservationForm, requestedDeliveryDate: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="specialRequirements">Special Requirements</Label>
              <Textarea
                id="specialRequirements"
                value={reservationForm.specialRequirements}
                onChange={(e) => setReservationForm({...reservationForm, specialRequirements: e.target.value})}
              />
            </div>
            <Button type="submit" className="w-full bg-horizop-gold text-horizop-navy hover:bg-horizop-gold/90">
              Submit Reservation
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* E-commerce Components */}
      <PurchaseFlow 
        isOpen={isPurchaseFlowOpen} 
        onClose={() => setIsPurchaseFlowOpen(false)} 
      />
      
      <ProductComparison 
        isOpen={isComparisonOpen} 
        onClose={() => setIsComparisonOpen(false)}
        products={comparisonProducts}
      />
      
      <OrderTracking 
        isOpen={isTrackingOpen} 
        onClose={() => setIsTrackingOpen(false)}
      />

      {/* Comment Form Modal */}
      {showCommentForm && selectedProductForComment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-horizop-navy">
                  Add Comment for {selectedProductForComment.name}
                </h2>
                <Button
                  variant="outline"
                  onClick={() => setShowCommentForm(false)}
                  className="text-horizop-navy"
                >
                  ✕
                </Button>
              </div>

              <form onSubmit={handleCommentSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="rating">Rating *</Label>
                  <div className="flex items-center space-x-2 mt-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Button
                        key={star}
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCommentInputChange('rating', star)}
                        className={`p-1 ${commentFormData.rating >= star ? 'text-yellow-500' : 'text-gray-300'}`}
                      >
                        <Star className="h-6 w-6" fill={commentFormData.rating >= star ? 'currentColor' : 'none'} />
                      </Button>
                    ))}
                    <span className="text-sm text-gray-600 ml-2">
                      {commentFormData.rating} out of 5 stars
                    </span>
                  </div>
                </div>

                <div>
                  <Label htmlFor="comment">Comment *</Label>
                  <Textarea
                    id="comment"
                    value={commentFormData.content}
                    onChange={(e) => handleCommentInputChange('content', e.target.value)}
                    required
                    placeholder="Share your experience with this product..."
                    rows={6}
                  />
                </div>

                <div className="flex justify-end space-x-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCommentForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={commentLoading}
                    className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
                  >
                    {commentLoading ? 'Submitting...' : 'Submit Comment'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to delete <strong>{productToDelete?.name}</strong>? 
              This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-4">
              <Button
                variant="outline"
                onClick={() => {
                  setIsDeleteDialogOpen(false);
                  setProductToDelete(null);
                }}
                disabled={deleteLoading}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDeleteProduct}
                disabled={deleteLoading}
                className="bg-red-600 hover:bg-red-700"
              >
                {deleteLoading ? 'Deleting...' : 'Delete Product'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default StoreNew;
export { StoreNew };