import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  Calendar,
  Building2
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { apiService } from '@/services/api';
import Footer from '@/components/layout/Footer';

interface ClientInquiry {
  id: number;
  subject: string;
  message: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  projectAddress: string;
  projectDetails: string;
  budgetRange: string;
  timeline: string;
  status: string;
  partnerResponse: string;
  responseDate: string;
  isUrgent: boolean;
  createdAt: string;
  updatedAt: string;
  offer: {
    id: number;
    title: string;
    partner: {
      companyName: string;
      email: string;
      phoneNumber: string;
      address: string;
      city: string;
      state: string;
      zipCode: string;
    };
  };
}

const ClientInquiryTracking: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [inquiries, setInquiries] = useState<ClientInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);

  const loadInquiries = useCallback(async () => {
    if (!user?.id) {
      console.warn('No user ID available for loading inquiries');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // Fetch real inquiries for the logged-in user
      const response = await apiService.getClientInquiries(user.id, 0, 50);
      const inquiriesData = (response as any).content || response || [];
      setInquiries(inquiriesData);
    } catch (error) {
      console.error('Failed to load inquiries:', error);
      toast.error('Failed to load your inquiries');
      setInquiries([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadInquiries();
    
    // Check for highlight parameter
    const highlightParam = searchParams.get('highlight');
    if (highlightParam) {
      setHighlightedId(parseInt(highlightParam));
    }
  }, [user, navigate, searchParams, loadInquiries]);

  // Scroll to highlighted inquiry when data is loaded
  useEffect(() => {
    if (highlightedId && inquiries.length > 0) {
      const element = document.getElementById(`inquiry-${highlightedId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        toast.info('Inquiry highlighted', { description: 'The inquiry you selected has been highlighted' });
        // Remove highlight after 3 seconds
        setTimeout(() => setHighlightedId(null), 3000);
      }
    }
  }, [highlightedId, inquiries]);

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'NEW': 'bg-yellow-100 text-yellow-800',
      'VIEWED': 'bg-blue-100 text-blue-800',
      'RESPONDED': 'bg-green-100 text-green-800',
      'QUOTED': 'bg-purple-100 text-purple-800',
      'APPROVED': 'bg-green-100 text-green-800',
      'REJECTED': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'NEW':
        return <AlertTriangle className="h-4 w-4" />;
      case 'VIEWED':
        return <Clock className="h-4 w-4" />;
      case 'RESPONDED':
        return <MessageSquare className="h-4 w-4" />;
      case 'QUOTED':
        return <DollarSign className="h-4 w-4" />;
      case 'APPROVED':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-horizop-gold mx-auto mb-4"></div>
          <p className="text-horizop-navy">Loading your inquiries...</p>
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
              onClick={() => navigate('/partner-marketplace')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Marketplace
            </Button>
          </div>
          <h1 className="text-3xl font-bold text-horizop-navy mb-2">My Inquiries</h1>
          <p className="text-horizop-navy/70">
            Track the status of your inquiries and communicate with partners
          </p>
        </div>

        {/* Inquiries List */}
        <div className="space-y-6">
          {inquiries.map((inquiry) => (
            <Card 
              key={inquiry.id} 
              id={`inquiry-${inquiry.id}`}
              className={`overflow-hidden transition-all duration-500 ${
                highlightedId === inquiry.id 
                  ? 'ring-4 ring-horizop-gold shadow-lg transform scale-[1.02]' 
                  : ''
              }`}
            >
              <CardHeader className="bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-xl">{inquiry.subject}</CardTitle>
                      <Badge className={getStatusColor(inquiry.status)}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(inquiry.status)}
                          {inquiry.status}
                        </div>
                      </Badge>
                      {inquiry.isUrgent && (
                        <Badge className="bg-red-100 text-red-800">URGENT</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">
                      Submitted on {new Date(inquiry.createdAt).toLocaleDateString()} at {new Date(inquiry.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Inquiry Details */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">Your Message</h3>
                      <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                        {inquiry.message}
                      </p>
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">Project Details</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gray-500" />
                          <span><strong>Address:</strong> {inquiry.projectAddress}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-gray-500" />
                          <span><strong>Budget:</strong> {inquiry.budgetRange}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-500" />
                          <span><strong>Timeline:</strong> {inquiry.timeline}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Partner Information & Response */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">Partner Information</h3>
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <h4 className="font-medium text-blue-900 mb-2">
                          {inquiry.offer?.partner?.companyName || 'Partner Information Not Available'}
                        </h4>
                        <div className="space-y-1 text-sm text-blue-800">
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            <span>{inquiry.offer?.partner?.email || 'Email not available'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            <span>{inquiry.offer?.partner?.phoneNumber || 'Phone not available'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>
                              {inquiry.offer?.partner ? 
                                `${inquiry.offer.partner.address || ''}, ${inquiry.offer.partner.city || ''}, ${inquiry.offer.partner.state || ''} ${inquiry.offer.partner.zipCode || ''}`.replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '') || 'Address not available'
                                : 'Address not available'
                              }
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {inquiry.partnerResponse && (
                      <div>
                        <h3 className="font-semibold text-gray-800 mb-2">Partner Response</h3>
                        <div className="bg-green-50 p-4 rounded-lg">
                          <p className="text-green-800 mb-2">{inquiry.partnerResponse}</p>
                          <p className="text-xs text-green-600">
                            Responded on {new Date(inquiry.responseDate).toLocaleDateString()} at {new Date(inquiry.responseDate).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.open(`mailto:${inquiry.offer.partner.email}?subject=Re: ${inquiry.subject}`)}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Email Partner
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.open(`tel:${inquiry.offer.partner.phoneNumber}`)}
                      >
                        <Phone className="h-4 w-4 mr-2" />
                        Call Partner
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {inquiries.length === 0 && (
            <Card className="p-12 text-center">
              <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No Inquiries Yet</h3>
              <p className="text-gray-500 mb-6">You haven't submitted any inquiries to partners yet.</p>
              <Button onClick={() => navigate('/partner-marketplace')}>
                Browse Partner Offers
              </Button>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ClientInquiryTracking;
