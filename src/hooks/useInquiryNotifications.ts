import { useCallback } from 'react';
import { useNotifications } from '@/context/NotificationContext';

// Helper functions for common notification types
export const useInquiryNotifications = () => {
  const { addNotification } = useNotifications();

  const notifyInquiryReceived = useCallback((inquiry: any) => {
    addNotification({
      type: 'info',
      title: 'New Inquiry Received',
      message: `You received a new inquiry from ${inquiry.clientName} about "${inquiry.subject}"`,
      actionUrl: '/partner-portal',
    });
  }, [addNotification]);

  const notifyInquiryStatusChanged = useCallback((inquiry: any, newStatus: string) => {
    addNotification({
      type: 'success',
      title: 'Order Status Updated',
      message: `Your order "${inquiry.subject}" status changed to ${newStatus}`,
      actionUrl: '/profile',
    });
  }, [addNotification]);

  const notifyOrderStatusChanged = useCallback((order: any, newStatus: string) => {
    addNotification({
      type: 'info',
      title: 'Order Status Updated',
      message: `Order #${order.orderNumber} status changed to ${newStatus}`,
      actionUrl: '/profile',
    });
  }, [addNotification]);

  const notifyPartnerResponse = useCallback((inquiry: any) => {
    addNotification({
      type: 'success',
      title: 'Partner Responded',
      message: `${inquiry.offer.partner.companyName} responded to your order "${inquiry.subject}"`,
      actionUrl: '/profile',
    });
  }, [addNotification]);

  return {
    notifyInquiryReceived,
    notifyInquiryStatusChanged,
    notifyOrderStatusChanged,
    notifyPartnerResponse,
  };
};
