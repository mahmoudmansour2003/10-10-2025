package com.horizonenergy.backend.service;

import com.horizonenergy.backend.model.*;
import com.horizonenergy.backend.model.PartnerOrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class PartnerOrderService {
    
    @Autowired
    private PartnerOrderRepository partnerOrderRepository;
    
    @Autowired
    private PartnerService partnerService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private PartnerOfferService partnerOfferService;
    
    @Autowired
    private NotificationService notificationService;
    
    // Create a new order
    public PartnerOrder createOrder(PartnerOrder order) {
        order.setCreatedAt(LocalDateTime.now());
        order.setOrderNumber(generateOrderNumber());
        order.setStatus(PartnerOrderStatus.PENDING);
        
        // Calculate commission (example: 5% of order amount)
        if (order.getAmount() != null) {
            BigDecimal commission = order.getAmount().multiply(new BigDecimal("0.05"));
            order.setCommission(commission);
        }
        
        return partnerOrderRepository.save(order);
    }
    
    // Create order from IDs (for API requests)
    public PartnerOrder createOrderFromIds(Long partnerId, Long clientId, Long offerId, String title, 
                                         String description, BigDecimal amount, String projectAddress, 
                                         String projectDetails, String clientNotes, LocalDateTime scheduledDate) {
        PartnerOrder order = new PartnerOrder();
        
        // Load entities by ID
        Partner partner = partnerService.getPartnerById(partnerId); // This already throws exception if not found
        
        User client = userService.getUserById(clientId);
        if (client == null) {
            throw new RuntimeException("Client not found with id: " + clientId);
        }
        
        PartnerOffer offer = null;
        if (offerId != null) {
            offer = partnerOfferService.getOfferById(offerId).orElse(null);
            if (offer == null) {
                throw new RuntimeException("Offer not found with id: " + offerId);
            }
        }
        
        // Set relationships
        order.setPartner(partner);
        order.setClient(client);
        order.setOffer(offer);
        
        // Set other fields
        order.setTitle(title);
        order.setDescription(description);
        order.setAmount(amount);
        order.setProjectAddress(projectAddress);
        order.setProjectDetails(projectDetails);
        order.setClientNotes(clientNotes);
        order.setScheduledDate(scheduledDate);
        
        return createOrder(order);
    }
    
    // Update order
    public PartnerOrder updateOrder(Long id, PartnerOrder orderDetails) {
        PartnerOrder order = partnerOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        
        // Update fields
        if (orderDetails.getTitle() != null) {
            order.setTitle(orderDetails.getTitle());
        }
        if (orderDetails.getDescription() != null) {
            order.setDescription(orderDetails.getDescription());
        }
        if (orderDetails.getAmount() != null) {
            order.setAmount(orderDetails.getAmount());
            // Recalculate commission
            BigDecimal commission = orderDetails.getAmount().multiply(new BigDecimal("0.05"));
            order.setCommission(commission);
        }
        if (orderDetails.getProjectAddress() != null) {
            order.setProjectAddress(orderDetails.getProjectAddress());
        }
        if (orderDetails.getProjectDetails() != null) {
            order.setProjectDetails(orderDetails.getProjectDetails());
        }
        if (orderDetails.getScheduledDate() != null) {
            order.setScheduledDate(orderDetails.getScheduledDate());
        }
        if (orderDetails.getClientNotes() != null) {
            order.setClientNotes(orderDetails.getClientNotes());
        }
        if (orderDetails.getPartnerNotes() != null) {
            order.setPartnerNotes(orderDetails.getPartnerNotes());
        }
        
        order.setUpdatedAt(LocalDateTime.now());
        return partnerOrderRepository.save(order);
    }
    
    // Update order status
    public PartnerOrder updateOrderStatus(Long id, PartnerOrderStatus status) {
        PartnerOrder order = partnerOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        
        PartnerOrderStatus oldStatus = order.getStatus();
        order.setStatus(status);
        order.setUpdatedAt(LocalDateTime.now());
        
        // Set completion date if status is COMPLETED
        if (status == PartnerOrderStatus.COMPLETED) {
            order.setCompletionDate(LocalDateTime.now());
        }
        
        PartnerOrder savedOrder = partnerOrderRepository.save(order);
        
        // Create notification for status change
        createPartnerOrderStatusNotification(savedOrder, oldStatus, status);
        
        return savedOrder;
    }
    
    // Get order by ID
    public Optional<PartnerOrder> getOrderById(Long id) {
        return partnerOrderRepository.findByIdWithDetails(id);
    }
    
    // Get orders by partner
    public Page<PartnerOrder> getOrdersByPartner(Long partnerId, Pageable pageable) {
        return partnerOrderRepository.findByPartnerIdWithDetails(partnerId, pageable);
    }
    
    // Get orders by client
    public Page<PartnerOrder> getOrdersByClient(Long clientId, Pageable pageable) {
        return partnerOrderRepository.findByClientIdWithDetails(clientId, pageable);
    }
    
    // Get orders by status
    public Page<PartnerOrder> getOrdersByStatus(PartnerOrderStatus status, Pageable pageable) {
        return partnerOrderRepository.findByStatusWithDetails(status, pageable);
    }
    
    // Get orders by partner and status
    public List<PartnerOrder> getOrdersByPartnerAndStatus(Long partnerId, PartnerOrderStatus status) {
        return partnerOrderRepository.findByPartnerIdAndStatus(partnerId, status);
    }
    
    // Get orders by date range
    public List<PartnerOrder> getOrdersByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return partnerOrderRepository.findByCreatedAtBetween(startDate, endDate);
    }
    
    // Get orders by partner and date range
    public List<PartnerOrder> getOrdersByPartnerAndDateRange(Long partnerId, LocalDateTime startDate, LocalDateTime endDate) {
        return partnerOrderRepository.findByPartnerIdAndCreatedAtBetween(partnerId, startDate, endDate);
    }
    
    // Get recent orders
    public Page<PartnerOrder> getRecentOrders(Pageable pageable) {
        return partnerOrderRepository.findRecentOrdersWithDetails(pageable);
    }
    
    // Get recent orders by partner
    public Page<PartnerOrder> getRecentOrdersByPartner(Long partnerId, Pageable pageable) {
        return partnerOrderRepository.findByPartnerIdOrderByCreatedAtDesc(partnerId, pageable);
    }
    
    // Calculate total revenue for partner
    public BigDecimal calculateTotalRevenueByPartner(Long partnerId) {
        return partnerOrderRepository.calculateTotalRevenueByPartnerId(partnerId);
    }
    
    // Calculate total platform commission
    public BigDecimal calculateTotalCommission() {
        return partnerOrderRepository.calculateTotalCommission();
    }
    
    // Delete order
    public void deleteOrder(Long id) {
        partnerOrderRepository.deleteById(id);
    }
    
    // Get all partner orders for admin
    public List<PartnerOrder> getAllPartnerOrders() {
        return partnerOrderRepository.findAll();
    }
    
    // Get statistics
    public long getTotalOrdersCount() {
        return partnerOrderRepository.count();
    }
    
    public long getOrdersCountByStatus(PartnerOrderStatus status) {
        return partnerOrderRepository.countByStatus(status);
    }
    
    public long getOrdersCountByPartner(Long partnerId, PartnerOrderStatus status) {
        return partnerOrderRepository.countByPartnerIdAndStatus(partnerId, status);
    }
    
    // Generate unique order number
    private String generateOrderNumber() {
        return "PO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
    
    private void createPartnerOrderStatusNotification(PartnerOrder order, PartnerOrderStatus oldStatus, PartnerOrderStatus newStatus) {
        if (oldStatus == newStatus) return; // No change
        
        String title = "Partner Order Status Updated";
        String message = String.format("Your partner order #%s status has been updated from %s to %s", 
                                    order.getOrderNumber(), oldStatus, newStatus);
        
        NotificationType type = getNotificationTypeForPartnerOrderStatus(newStatus);
        String actionUrl = "/partner-orders/" + order.getId();
        
        // Get the client user for notification
        User client = userService.getUserById(order.getClient().getId());
        if (client != null) {
            notificationService.createNotification(
                client, 
                title, 
                message, 
                type, 
                actionUrl, 
                "PARTNER_ORDER", 
                order.getId()
            );
        }
    }
    
    private NotificationType getNotificationTypeForPartnerOrderStatus(PartnerOrderStatus status) {
        switch (status) {
            case CONFIRMED:
            case IN_PROGRESS:
            case COMPLETED:
                return NotificationType.SUCCESS;
            case CANCELLED:
            case DISPUTED:
                return NotificationType.ERROR;
            case PENDING:
            case REFUNDED:
            default:
                return NotificationType.INFO;
        }
    }
}
