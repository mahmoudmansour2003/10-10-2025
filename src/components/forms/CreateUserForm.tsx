import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiService, User } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface CreateUserFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

const CreateUserForm: React.FC<CreateUserFormProps> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    companyName: '',
    phoneNumber: '',
    role: 'INSTALLER' as 'INSTALLER' | 'DISTRIBUTOR' | 'FINANCIAL_CUSTOMER',
    // Role-specific fields
    installerCertificationNumber: '',
    primaryServiceArea: '',
    yearsOfExperience: '',
    primaryDistributionRegion: '',
    estimatedAnnualSalesVolume: '',
    numberOfActiveClients: '',
    areaOfInterest: '',
    estimatedInvestmentCapital: '',
    preferredContactMethod: '',
    // Additional fields
    profileImageUrl: '',
    emailVerified: true,
    isBlocked: false
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password || !formData.companyName) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setIsSubmitting(true);

    try {
      const userData: User = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        companyName: formData.companyName,
        phoneNumber: formData.phoneNumber,
        role: formData.role,
        emailVerified: formData.emailVerified,
        isBlocked: formData.isBlocked,
        profileImageUrl: formData.profileImageUrl,
        // Role-specific fields
        installerCertificationNumber: formData.installerCertificationNumber,
        primaryServiceArea: formData.primaryServiceArea,
        yearsOfExperience: formData.yearsOfExperience ? parseInt(formData.yearsOfExperience) : undefined,
        primaryDistributionRegion: formData.primaryDistributionRegion,
        estimatedAnnualSalesVolume: formData.estimatedAnnualSalesVolume,
        numberOfActiveClients: formData.numberOfActiveClients ? parseInt(formData.numberOfActiveClients) : undefined,
        areaOfInterest: formData.areaOfInterest,
        estimatedInvestmentCapital: formData.estimatedInvestmentCapital,
        preferredContactMethod: formData.preferredContactMethod
      };

      const response = await apiService.createUser(userData);
      
      if (response.success) {
        toast.success(response.message || 'User created successfully!');
        onSuccess();
      } else {
        // Handle validation errors
        if (response.fieldErrors) {
          const fieldErrors = Object.entries(response.fieldErrors)
            .map(([field, message]) => `${field}: ${message}`)
            .join(', ');
          toast.error(`Validation failed: ${fieldErrors}`);
        } else {
          toast.error(response.message || 'Failed to create user. Please try again.');
        }
      }
    } catch (error: any) {
      console.error('Error creating user:', error);
      
      // Handle API error response
      if (error.response?.data) {
        const errorData = error.response.data;
        if (errorData.fieldErrors) {
          const fieldErrors = Object.entries(errorData.fieldErrors)
            .map(([field, message]) => `${field}: ${message}`)
            .join(', ');
          toast.error(`Validation failed: ${fieldErrors}`);
        } else {
          toast.error(errorData.message || 'Failed to create user. Please try again.');
        }
      } else {
        toast.error('Failed to create user. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderRoleSpecificFields = () => {
    switch (formData.role) {
      case 'INSTALLER':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="installerCertificationNumber">Certification Number</Label>
              <Input
                id="installerCertificationNumber"
                value={formData.installerCertificationNumber}
                onChange={(e) => handleInputChange('installerCertificationNumber', e.target.value)}
                placeholder="Enter certification number"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="primaryServiceArea">Primary Service Area</Label>
              <Input
                id="primaryServiceArea"
                value={formData.primaryServiceArea}
                onChange={(e) => handleInputChange('primaryServiceArea', e.target.value)}
                placeholder="Enter primary service area"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="yearsOfExperience">Years of Experience</Label>
              <Input
                id="yearsOfExperience"
                type="number"
                value={formData.yearsOfExperience}
                onChange={(e) => handleInputChange('yearsOfExperience', e.target.value)}
                placeholder="Enter years of experience"
              />
            </div>
          </>
        );
      case 'DISTRIBUTOR':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="primaryDistributionRegion">Primary Distribution Region</Label>
              <Input
                id="primaryDistributionRegion"
                value={formData.primaryDistributionRegion}
                onChange={(e) => handleInputChange('primaryDistributionRegion', e.target.value)}
                placeholder="Enter primary distribution region"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="estimatedAnnualSalesVolume">Estimated Annual Sales Volume</Label>
              <Input
                id="estimatedAnnualSalesVolume"
                value={formData.estimatedAnnualSalesVolume}
                onChange={(e) => handleInputChange('estimatedAnnualSalesVolume', e.target.value)}
                placeholder="Enter estimated annual sales volume"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="numberOfActiveClients">Number of Active Clients</Label>
              <Input
                id="numberOfActiveClients"
                type="number"
                value={formData.numberOfActiveClients}
                onChange={(e) => handleInputChange('numberOfActiveClients', e.target.value)}
                placeholder="Enter number of active clients"
              />
            </div>
          </>
        );
      case 'FINANCIAL_CUSTOMER':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="areaOfInterest">Area of Interest</Label>
              <Input
                id="areaOfInterest"
                value={formData.areaOfInterest}
                onChange={(e) => handleInputChange('areaOfInterest', e.target.value)}
                placeholder="Enter area of interest"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="estimatedInvestmentCapital">Estimated Investment Capital</Label>
              <Input
                id="estimatedInvestmentCapital"
                value={formData.estimatedInvestmentCapital}
                onChange={(e) => handleInputChange('estimatedInvestmentCapital', e.target.value)}
                placeholder="Enter estimated investment capital"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="preferredContactMethod">Preferred Contact Method</Label>
              <Input
                id="preferredContactMethod"
                value={formData.preferredContactMethod}
                onChange={(e) => handleInputChange('preferredContactMethod', e.target.value)}
                placeholder="Enter preferred contact method"
              />
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Basic Information */}
        <div className="space-y-2">
          <Label htmlFor="firstName">First Name *</Label>
          <Input
            id="firstName"
            value={formData.firstName}
            onChange={(e) => handleInputChange('firstName', e.target.value)}
            placeholder="Enter first name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Last Name *</Label>
          <Input
            id="lastName"
            value={formData.lastName}
            onChange={(e) => handleInputChange('lastName', e.target.value)}
            placeholder="Enter last name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            placeholder="Enter email address"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password *</Label>
          <Input
            id="password"
            type="password"
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            placeholder="Enter password (min 6 characters)"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="companyName">Company Name *</Label>
          <Input
            id="companyName"
            value={formData.companyName}
            onChange={(e) => handleInputChange('companyName', e.target.value)}
            placeholder="Enter company name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phoneNumber">Phone Number</Label>
          <Input
            id="phoneNumber"
            value={formData.phoneNumber}
            onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
            placeholder="Enter phone number"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">Role *</Label>
          <Select value={formData.role} onValueChange={(value: 'INSTALLER' | 'DISTRIBUTOR' | 'FINANCIAL_CUSTOMER') => handleInputChange('role', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="INSTALLER">Installer</SelectItem>
              <SelectItem value="DISTRIBUTOR">Distributor</SelectItem>
              <SelectItem value="FINANCIAL_CUSTOMER">Financial Customer</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="profileImageUrl">Profile Image URL</Label>
          <Input
            id="profileImageUrl"
            value={formData.profileImageUrl}
            onChange={(e) => handleInputChange('profileImageUrl', e.target.value)}
            placeholder="Enter profile image URL (optional)"
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.emailVerified}
              onChange={(e) => handleInputChange('emailVerified', e.target.checked)}
              className="rounded"
            />
            <span>Email Verified</span>
          </Label>
        </div>
        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.isBlocked}
              onChange={(e) => handleInputChange('isBlocked', e.target.checked)}
              className="rounded"
            />
            <span>Account Blocked</span>
          </Label>
        </div>
      </div>

      {/* Role-specific fields */}
      {formData.role && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-horizop-navy">Role-Specific Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderRoleSpecificFields()}
          </div>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end space-x-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            'Create User'
          )}
        </Button>
      </div>
    </form>
  );
};

export default CreateUserForm;
