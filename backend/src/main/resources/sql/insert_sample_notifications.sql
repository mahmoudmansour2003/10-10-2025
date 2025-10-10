-- Insert sample notifications for testing
INSERT IGNORE INTO notifications (user_id, title, message, type, is_read, action_url, related_entity_type, related_entity_id, created_at) VALUES
(1, 'Welcome to Horizop Energy!', 'Thank you for joining our platform. Start exploring our EV charging solutions.', 'info', false, '/store', 'WELCOME', NULL, NOW()),
(1, 'Order Confirmed', 'Your order #ORD-12345 has been confirmed and is being processed.', 'success', false, '/orders/12345', 'ORDER', 12345, NOW()),
(1, 'Payment Received', 'Payment for order #ORD-12345 has been successfully processed.', 'success', false, '/orders/12345', 'ORDER', 12345, NOW()),
(1, 'Order Shipped', 'Your order #ORD-12345 has been shipped. Tracking number: TRK-789012.', 'info', false, '/orders/12345', 'ORDER', 12345, NOW()),
(1, 'Partner Order Updated', 'Your partner order #PO-67890 status has been updated to IN_PROGRESS.', 'info', false, '/partner-orders/67890', 'PARTNER_ORDER', 67890, NOW());
