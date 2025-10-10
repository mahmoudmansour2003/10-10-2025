package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.model.*;
import com.horizonenergy.backend.dto.PartnerOrderResponse;
import com.horizonenergy.backend.service.PartnerOrderService;
import com.horizonenergy.backend.util.DTOConverter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/partner-orders")
@CrossOrigin(origins = "*")
public class PartnerOrderController {

    @Autowired
    private PartnerOrderService partnerOrderService;

    // Create a new order
    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody PartnerOrder order) {
        try {
            PartnerOrder createdOrder = partnerOrderService.createOrder(order);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Order created successfully");
            response.put("order", createdOrder);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create order: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    // Create order from IDs (simplified API)
    @PostMapping("/create")
    public ResponseEntity<?> createOrderFromIds(@RequestBody Map<String, Object> orderData) {
        try {
            Long partnerId = Long.valueOf(orderData.get("partner").toString());
            Long clientId = Long.valueOf(orderData.get("client").toString());
            Long offerId = orderData.get("offer") != null ? Long.valueOf(orderData.get("offer").toString()) : null;
            String title = orderData.get("title").toString();
            String description = orderData.get("description").toString();
            BigDecimal amount = new BigDecimal(orderData.get("amount").toString());
            String projectAddress = orderData.get("projectAddress") != null ? orderData.get("projectAddress").toString() : null;
            String projectDetails = orderData.get("projectDetails") != null ? orderData.get("projectDetails").toString() : null;
            String clientNotes = orderData.get("clientNotes") != null ? orderData.get("clientNotes").toString() : null;
            
            java.time.LocalDateTime scheduledDate = null;
            if (orderData.get("scheduledDateTime") != null) {
                scheduledDate = java.time.LocalDateTime.parse(orderData.get("scheduledDateTime").toString());
            }

            PartnerOrder createdOrder = partnerOrderService.createOrderFromIds(
                partnerId, clientId, offerId, title, description, amount, 
                projectAddress, projectDetails, clientNotes, scheduledDate
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Order created successfully");
            response.put("order", createdOrder);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create order: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Get orders by partner
    @GetMapping("/partner/{partnerId}")
    public ResponseEntity<Page<PartnerOrderResponse>> getOrdersByPartner(
            @PathVariable Long partnerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOrder> orders = partnerOrderService.getOrdersByPartner(partnerId, pageable);
            Page<PartnerOrderResponse> response = orders.map(DTOConverter::convertToPartnerOrderResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Get orders by client
    @GetMapping("/client/{clientId}")
    public ResponseEntity<Page<PartnerOrderResponse>> getOrdersByClient(
            @PathVariable Long clientId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOrder> orders = partnerOrderService.getOrdersByClient(clientId, pageable);
            Page<PartnerOrderResponse> response = orders.map(DTOConverter::convertToPartnerOrderResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Update order status
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            PartnerOrderStatus orderStatus = PartnerOrderStatus.valueOf(status.toUpperCase());
            PartnerOrder order = partnerOrderService.updateOrderStatus(id, orderStatus);
            
            Map<String, Object> result = new HashMap<>();
            result.put("message", "Order status updated successfully");
            result.put("order", order);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update order status: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Get order by ID
    @GetMapping("/{id}")
    public ResponseEntity<PartnerOrder> getOrderById(@PathVariable Long id) {
        try {
            return partnerOrderService.getOrderById(id)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Get orders by status
    @GetMapping("/status/{status}")
    public ResponseEntity<Page<PartnerOrderResponse>> getOrdersByStatus(
            @PathVariable String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            PartnerOrderStatus orderStatus = PartnerOrderStatus.valueOf(status.toUpperCase());
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOrder> orders = partnerOrderService.getOrdersByStatus(orderStatus, pageable);
            Page<PartnerOrderResponse> response = orders.map(DTOConverter::convertToPartnerOrderResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Get recent orders
    @GetMapping("/recent")
    public ResponseEntity<Page<PartnerOrderResponse>> getRecentOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOrder> orders = partnerOrderService.getRecentOrders(pageable);
            Page<PartnerOrderResponse> response = orders.map(DTOConverter::convertToPartnerOrderResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Calculate total revenue for partner
    @GetMapping("/partner/{partnerId}/revenue")
    public ResponseEntity<Map<String, Object>> getPartnerRevenue(@PathVariable Long partnerId) {
        try {
            BigDecimal totalRevenue = partnerOrderService.calculateTotalRevenueByPartner(partnerId);
            Map<String, Object> result = new HashMap<>();
            result.put("partnerId", partnerId);
            result.put("totalRevenue", totalRevenue);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Calculate total platform commission
    @GetMapping("/commission/total")
    public ResponseEntity<Map<String, Object>> getTotalCommission() {
        try {
            BigDecimal totalCommission = partnerOrderService.calculateTotalCommission();
            Map<String, Object> result = new HashMap<>();
            result.put("totalCommission", totalCommission);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Delete order
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOrder(@PathVariable Long id) {
        try {
            partnerOrderService.deleteOrder(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Order deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete order: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
