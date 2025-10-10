import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  Clock, 
  DollarSign,
  Building2,
  Phone,
  Mail,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { apiService, PartnerOffer } from '@/services/api';
import { useNavigate } from 'react-router-dom';
import Footer from '@/components/layout/Footer';

const PartnerMarketplace: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  const [offers, setOffers] = useState<PartnerOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalOffers, setTotalOffers] = useState(0);

  const categories = [
    { value: 'CHARGING_STATIONS', label: 'Charging Stations' },
    { value: 'INSTALLATION', label: 'Installation' },
    { value: 'MAINTENANCE', label: 'Maintenance' },
    { value: 'CONSULTING', label: 'Consulting' },
    { value: 'FINANCING', label: 'Financing' },
    { value: 'TRAINING', label: 'Training' },
    { value: 'SOFTWARE', label: 'Software' },
    { value: 'HARDWARE', label: 'Hardware' },
    { value: 'ACCESSORIES', label: 'Accessories' },
    { value: 'CUSTOM_SOLUTIONS', label: 'Custom Solutions' }
  ];

  const offerTypes = [
    { value: 'PRODUCT', label: 'Product' },
    { value: 'SERVICE', label: 'Service' },
    { value: 'PACKAGE', label: 'Package' },
    { value: 'CONSULTATION', label: 'Consultation' },
    { value: 'MAINTENANCE', label: 'Maintenance' },
    { value: 'TRAINING', label: 'Training' },
    { value: 'FINANCING', label: 'Financing' },
    { value: 'CUSTOM', label: 'Custom' }
  ];

  useEffect(() => {
    loadOffers();
  }, [currentPage, selectedCategory, selectedType, priceRange]);

  const loadOffers = async () => {
    try {
      setLoading(true);

      let response;
      if (searchQuery) {
        response = await apiService.searchOffers(searchQuery, currentPage, 12);
      } else if (selectedCategory && selectedCategory !== 'all') {
        response = await apiService.getOffersByCategory(selectedCategory, currentPage, 12);
      } else if (selectedType && selectedType !== 'all') {
        response = await apiService.getOffersByType(selectedType, currentPage, 12);
      } else if (priceRange.min || priceRange.max) {
        const minPrice = parseFloat(priceRange.min) || 0;
        const maxPrice = parseFloat(priceRange.max) || 999999;
        response = await apiService.getOffersByPriceRange(minPrice, maxPrice, currentPage, 12);
      } else {
        response = await apiService.getMarketplaceOffers(currentPage, 12);
      }
      
      setOffers(response.content);
      setTotalPages(response.totalPages);
      setTotalOffers(response.totalElements);
    } catch (error) {
      console.error('Failed to load offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(0);
    loadOffers();
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category === 'all' ? '' : category);
    setSelectedType('');
    setSearchQuery('');
    setCurrentPage(0);
  };

  const handleTypeChange = (type: string) => {
    setSelectedType(type === 'all' ? '' : type);
    setSelectedCategory('');
    setSearchQuery('');
    setCurrentPage(0);
  };

  const handlePriceFilter = () => {
    setCurrentPage(0);
    loadOffers();
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedType('all');
    setPriceRange({ min: '', max: '' });
    setCurrentPage(0);
  };

  const formatPrice = (price: number, priceType: string) => {
    if (priceType === 'FREE') return 'Free';
    if (priceType === 'QUOTE_ONLY') return 'Quote Required';
    if (priceType === 'HOURLY') return `$${price}/hour`;
    if (priceType === 'PER_SQUARE_FOOT') return `$${price}/sq ft`;
    if (priceType === 'PER_UNIT') return `$${price}/unit`;
    return `$${price}`;
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'CHARGING_STATIONS': 'bg-blue-100 text-blue-800',
      'INSTALLATION': 'bg-green-100 text-green-800',
      'MAINTENANCE': 'bg-yellow-100 text-yellow-800',
      'CONSULTING': 'bg-purple-100 text-purple-800',
      'FINANCING': 'bg-orange-100 text-orange-800',
      'TRAINING': 'bg-pink-100 text-pink-800',
      'SOFTWARE': 'bg-indigo-100 text-indigo-800',
      'HARDWARE': 'bg-gray-100 text-gray-800',
      'ACCESSORIES': 'bg-cyan-100 text-cyan-800',
      'CUSTOM_SOLUTIONS': 'bg-rose-100 text-rose-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-horizop-navy mb-4">
            Partner Marketplace
          </h1>
          <p className="text-horizop-navy/70 text-lg max-w-2xl mx-auto mb-4">
            Discover trusted partners and place orders for your energy needs
          </p>
          <div className="flex justify-center gap-4">
            <Button 
              variant="outline" 
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2"
            >
              <MessageSquare className="h-4 w-4" />
              Track My Orders
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search offers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10"
                />
              </div>

              {/* Category Filter */}
              <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Type Filter */}
              <Select value={selectedType} onValueChange={handleTypeChange}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {offerTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Search Button */}
              <Button onClick={handleSearch} className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold">
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>

            {/* Price Range Filter */}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Min Price"
                  type="number"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                  className="w-32"
                />
                <span className="text-gray-500">to</span>
                <Input
                  placeholder="Max Price"
                  type="number"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                  className="w-32"
                />
                <Button onClick={handlePriceFilter} variant="outline" size="sm">
                  Apply
                </Button>
              </div>
              <Button onClick={clearFilters} variant="outline" size="sm">
                Clear Filters
              </Button>
            </div>

            {/* Results Count */}
            <div className="text-sm text-gray-600">
              Showing {offers.length} of {totalOffers} offers
            </div>
          </CardContent>
        </Card>

        {/* Offers Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : offers.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No offers found</h3>
              <p className="text-gray-500 mb-4">Try adjusting your search criteria or filters</p>
              <Button onClick={clearFilters} variant="outline">
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {offers.map((offer) => (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow duration-300">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <Badge className={getCategoryColor(offer.category)}>
                        {offer.category.replace('_', ' ')}
                      </Badge>
                      <div className="flex items-center text-sm text-gray-500">
                        <Star className="h-4 w-4 mr-1" />
                        {offer.partner?.rating || 0}
                      </div>
                    </div>
                    <CardTitle className="text-lg line-clamp-2">{offer.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {offer.shortDescription || offer.description}
                    </p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-500">
                        <Building2 className="h-4 w-4 mr-2" />
                        {offer.partner?.companyName}
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <Phone className="h-4 w-4 mr-2" />
                        {offer.partner?.phoneNumber || 'Contact for phone'}
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <Mail className="h-4 w-4 mr-2" />
                        {offer.partner?.email}
                      </div>
                      {offer.deliveryTime && (
                        <div className="flex items-center text-sm text-gray-500">
                          <Clock className="h-4 w-4 mr-2" />
                          {offer.deliveryTime}
                        </div>
                      )}
                      {offer.serviceArea && (
                        <div className="flex items-center text-sm text-gray-500">
                          <MapPin className="h-4 w-4 mr-2" />
                          {Array.isArray(offer.serviceArea) ? offer.serviceArea.join(', ') : offer.serviceArea || 'N/A'}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div className="text-lg font-semibold text-horizop-navy">
                        {offer.price ? formatPrice(offer.price, offer.priceType || 'FIXED') : 'Contact for Price'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {offer.viewCount} views
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        className="flex-1 bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
                        onClick={() => navigate(`/partner-offer/${offer.id}`)}
                      >
                        Place Order
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => navigate(`/partner-offer/${offer.id}?action=contact`)}
                      >
                        Contact
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center mt-8 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
              disabled={currentPage === 0}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            
            <div className="flex items-center gap-1">
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                const page = i;
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className={currentPage === page ? "bg-horizop-gold text-horizop-navy" : ""}
                  >
                    {page + 1}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
              disabled={currentPage === totalPages - 1}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default PartnerMarketplace;
