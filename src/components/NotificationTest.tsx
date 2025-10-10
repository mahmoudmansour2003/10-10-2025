import React from 'react';
import { useNotifications } from '@/context/NotificationContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const NotificationTest: React.FC = () => {
  const { addNotification } = useNotifications();

  const testNotifications = [
    {
      type: 'success' as const,
      title: 'Order Confirmed',
      message: 'Your order #ORD-12345 has been confirmed and is being processed.',
      actionUrl: '/orders/12345'
    },
    {
      type: 'info' as const,
      title: 'Order Shipped',
      message: 'Your order #ORD-12345 has been shipped. Tracking number: TRK-789012.',
      actionUrl: '/orders/12345'
    },
    {
      type: 'warning' as const,
      title: 'Payment Pending',
      message: 'Payment for order #ORD-12346 is still pending. Please complete payment.',
      actionUrl: '/orders/12346'
    },
    {
      type: 'error' as const,
      title: 'Order Cancelled',
      message: 'Your order #ORD-12347 has been cancelled due to payment failure.',
      actionUrl: '/orders/12347'
    }
  ];

  const handleTestNotification = (notification: any) => {
    addNotification(notification);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Notification System Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Click the buttons below to test different types of notifications. 
          Check the notification bell in the header to see them.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testNotifications.map((notification, index) => (
            <Button
              key={index}
              variant="outline"
              onClick={() => handleTestNotification(notification)}
              className="h-auto p-4 flex flex-col items-start space-y-2"
            >
              <div className="font-medium">{notification.title}</div>
              <div className="text-sm text-gray-600 text-left">
                {notification.message}
              </div>
            </Button>
          ))}
        </div>
        
        <div className="pt-4 border-t">
          <p className="text-xs text-gray-500">
            These are test notifications. In production, notifications will be 
            automatically created when order statuses change.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationTest;
