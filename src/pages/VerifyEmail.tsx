import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, XCircle, Loader2, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiService } from '@/services/api';

const VerifyEmail = () => {
  console.log('VerifyEmail component is rendering');
  
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isVerifying, setIsVerifying] = useState(true);
  const [verificationStatus, setVerificationStatus] = useState<'success' | 'error' | 'loading'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const hasVerifiedRef = useRef(false);

  const token = searchParams.get('token');
  console.log('Token from URL params:', token);

  useEffect(() => {
    if (hasVerifiedRef.current) {
      return;
    }
    hasVerifiedRef.current = true;

    const verifyEmail = async () => {
      console.log('VerifyEmail component loaded with token:', token);
      
      if (!token) {
        console.log('No token provided');
        setVerificationStatus('error');
        setErrorMessage('No verification token provided');
        setIsVerifying(false);
        return;
      }

      try {
        console.log('Attempting to verify email with token:', token);
        const response = await apiService.verifyEmail(token);
        console.log('Verification response:', response);
        setVerificationStatus('success');
        toast({
          title: "Email Verified!",
          description: "Your email has been successfully verified. You can now log in.",
        });
      } catch (error: any) {
        console.error('Email verification error:', error);
        setVerificationStatus('error');
        setErrorMessage(error.message || 'Failed to verify email. The token may be invalid or expired.');
        toast({
          title: "Verification Failed",
          description: error.message || 'Failed to verify email. The token may be invalid or expired.',
          variant: "destructive",
        });
      } finally {
        setIsVerifying(false);
      }
    };

    verifyEmail();
  }, [token, toast]);

  const handleGoToLogin = () => {
    navigate('/login');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-horizop-navy">
            Email Verification
          </CardTitle>
          <CardDescription>
            {isVerifying ? 'Verifying your email address...' : 'Email verification complete'}
          </CardDescription>
          <div className="text-sm text-gray-500 mt-2">
            Debug: Token = {token || 'No token'}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {isVerifying ? (
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="h-12 w-12 text-horizop-gold animate-spin" />
              <p className="text-center text-horizop-navy/70">
                Please wait while we verify your email address...
              </p>
            </div>
          ) : verificationStatus === 'success' ? (
            <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-semibold text-green-800 mb-2">
                  Email Verified Successfully!
                </h3>
                <p className="text-green-700">
                  Your email address has been verified. You can now log in to your account.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <Button 
                  onClick={handleGoToLogin}
                  className="flex-1 bg-horizop-gold text-horizop-navy font-bold hover:bg-horizop-navy hover:text-horizop-gold"
                >
                  Go to Login
                </Button>
                <Button 
                  onClick={handleGoHome}
                  variant="outline"
                  className="flex-1 border-horizop-gold text-horizop-navy hover:bg-horizop-gold"
                >
                  Go Home
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-semibold text-red-800 mb-2">
                  Verification Failed
                </h3>
                <Alert className="text-left">
                  <AlertDescription>
                    {errorMessage}
                  </AlertDescription>
                </Alert>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <Button 
                  onClick={handleGoToLogin}
                  className="flex-1 bg-horizop-gold text-horizop-navy font-bold hover:bg-horizop-navy hover:text-horizop-gold"
                >
                  Try Again
                </Button>
                <Button 
                  onClick={handleGoHome}
                  variant="outline"
                  className="flex-1 border-horizop-gold text-horizop-navy hover:bg-horizop-gold"
                >
                  Go Home
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default VerifyEmail;
