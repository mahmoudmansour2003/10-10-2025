import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { apiService, Partner, PartnerOffer } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { 
  ArrowLeft, 
  Save, 
  Upload,
  Building2,
  DollarSign,
  MapPin,
  Clock,
  Shield,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import Footer from '@/components/layout/Footer';

interface PartnerOfferForm {
  title: string;
  description: string;
  shortDescription: string;
  offerType: string;
  category: string;
  price: string;
  priceType: string;
  serviceArea: string;
  deliveryTime: string;
  warrantyPeriod: string;
  availability: string;
}

const PartnerOfferCreate: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [partner, setPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<PartnerOfferForm>({
    title: '',
    description: '',
    shortDescription: '',
    offerType: '',
    category: '',
    price: '',
    priceType: 'FIXED',
    serviceArea: '',
    deliveryTime: '',
    warrantyPeriod: '',
    availability: ''
  });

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

  const priceTypes = [
    { value: 'FIXED', label: 'Fixed Price' },
    { value: 'HOURLY', label: 'Per Hour' },
    { value: 'PER_SQUARE_FOOT', label: 'Per Square Foot' },
    { value: 'PER_UNIT', label: 'Per Unit' },
    { value: 'QUOTE_ONLY', label: 'Quote Required' },
    { value: 'FREE', label: 'Free' }
  ];

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    checkPartnerStatus();
  }, [user, navigate]);

  const checkPartnerStatus = async () => {
    try {
      setLoading(true);
      const response = await apiService.checkPartnerStatus(user!.id!);
      if (!response.isPartner) {
        toast.error('Access denied. You must be an approved partner to create offers.');
        navigate('/partner-program');
        return;
      }
      setPartner(response.partner);
    } catch (error) {
      console.error('Failed to check partner status:', error);
      toast.error('Failed to verify partner status');
      navigate('/partner-program');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof PartnerOfferForm, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleServiceAreaChange = (value: string) => {
    // Convert comma-separated areas to JSON array
    const areas = value.split(',').map(area => area.trim()).filter(area => area);
    setFormData(prev => ({
      ...prev,
      serviceArea: JSON.stringify(areas)
    }));
  };

  const handleAvailabilityChange = (value: string) => {
    // Store availability as JSON
    const availability = {
      schedule: value,
      responseTime: '24 hours',
      emergency: false
    };
    setFormData(prev => ({
      ...prev,
      availability: JSON.stringify(availability)
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return false;
    }
    if (!formData.description.trim()) {
      toast.error('Description is required');
      return false;
    }
    if (!formData.offerType) {
      toast.error('Offer type is required');
      return false;
    }
    if (!formData.category) {
      toast.error('Category is required');
      return false;
    }
    if (formData.priceType !== 'FREE' && formData.priceType !== 'QUOTE_ONLY' && !formData.price.trim()) {
      toast.error('Price is required for this price type');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      
      const offerData = {
        title: formData.title,
        description: formData.description,
        shortDescription: formData.shortDescription || formData.description.substring(0, 200),
        offerType: formData.offerType,
        category: formData.category,
        price: formData.price ? parseFloat(formData.price) : null,
        priceType: formData.priceType,
        serviceArea: formData.serviceArea,
        deliveryTime: formData.deliveryTime,
        warrantyPeriod: formData.warrantyPeriod ? parseInt(formData.warrantyPeriod) : null,
        availability: formData.availability,
        partner: {
          id: partner!.id
        },
        isActive: true
      };

      const response = await apiService.createPartnerOffer(offerData);
      
      toast.success('Offer created successfully! It will be reviewed by our team.');
      navigate('/partner-portal');
      
    } catch (error) {
      console.error('Failed to create offer:', error);
      toast.error('Failed to create offer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-horizop-gold mx-auto mb-4"></div>
          <p className="text-horizop-navy">Loading...</p>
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
              onClick={() => navigate('/partner-portal')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Portal
            </Button>
          </div>
          <h1 className="text-3xl font-bold text-horizop-navy mb-2">
            Create New Offer
          </h1>
          <p className="text-horizop-navy/70">
            Create a new service or product offer for the marketplace
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      placeholder="Enter offer title"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="shortDescription">Short Description</Label>
                    <Textarea
                      id="shortDescription"
                      value={formData.shortDescription}
                      onChange={(e) => handleInputChange('shortDescription', e.target.value)}
                      placeholder="Brief description (optional)"
                      rows={2}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Full Description *</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Detailed description of your offer"
                      rows={4}
                      required
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Offer Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    Offer Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="offerType">Offer Type *</Label>
                      <Select value={formData.offerType} onValueChange={(value) => handleInputChange('offerType', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select offer type" />
                        </SelectTrigger>
                        <SelectContent>
                          {offerTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="category">Category *</Label>
                      <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.value} value={category.value}>
                              {category.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Pricing */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Pricing
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="priceType">Price Type</Label>
                      <Select value={formData.priceType} onValueChange={(value) => handleInputChange('priceType', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select price type" />
                        </SelectTrigger>
                        <SelectContent>
                          {priceTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {formData.priceType !== 'FREE' && formData.priceType !== 'QUOTE_ONLY' && (
                      <div>
                        <Label htmlFor="price">Price ($)</Label>
                        <Input
                          id="price"
                          type="number"
                          step="0.01"
                          value={formData.price}
                          onChange={(e) => handleInputChange('price', e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Service Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Service Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="serviceArea">Service Areas</Label>
                    <Input
                      id="serviceArea"
                      value={formData.serviceArea ? JSON.parse(formData.serviceArea).join(', ') : ''}
                      onChange={(e) => handleServiceAreaChange(e.target.value)}
                      placeholder="Enter service areas (comma-separated)"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="deliveryTime">Delivery Time</Label>
                    <Input
                      id="deliveryTime"
                      value={formData.deliveryTime}
                      onChange={(e) => handleInputChange('deliveryTime', e.target.value)}
                      placeholder="e.g., 2-3 weeks, 1-2 days"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="warrantyPeriod">Warranty Period (months)</Label>
                    <Input
                      id="warrantyPeriod"
                      type="number"
                      value={formData.warrantyPeriod}
                      onChange={(e) => handleInputChange('warrantyPeriod', e.target.value)}
                      placeholder="12"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="availability">Availability</Label>
                    <Textarea
                      id="availability"
                      value={formData.availability ? JSON.parse(formData.availability).schedule : ''}
                      onChange={(e) => handleAvailabilityChange(e.target.value)}
                      placeholder="Describe your availability schedule"
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Company Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    Company
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="font-medium">{partner?.companyName}</p>
                    <p className="text-sm text-gray-600">{partner?.businessType}</p>
                    <p className="text-sm text-gray-600">{partner?.contactPerson}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Guidelines */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Guidelines
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <p className="font-medium">Review Process:</p>
                    <p className="text-gray-600">All offers are reviewed before being published to the marketplace.</p>
                  </div>
                  <div>
                    <p className="font-medium">Quality Standards:</p>
                    <p className="text-gray-600">Ensure your offer meets our quality and service standards.</p>
                  </div>
                  <div>
                    <p className="font-medium">Pricing:</p>
                    <p className="text-gray-600">Be transparent and competitive with your pricing.</p>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <Button 
                      type="submit" 
                      className="w-full bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                          Creating...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          Create Offer
                        </>
                      )}
                    </Button>
                    
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="w-full"
                      onClick={() => navigate('/partner-portal')}
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
};

export default PartnerOfferCreate;
