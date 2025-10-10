package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.model.User;
import com.horizonenergy.backend.model.Product;
import com.horizonenergy.backend.model.Order;
import com.horizonenergy.backend.model.OrderStatus;
import com.horizonenergy.backend.model.ProductStatus;
import com.horizonenergy.backend.model.Quote;
import com.horizonenergy.backend.model.Reservation;
import com.horizonenergy.backend.model.Comment;
import com.horizonenergy.backend.model.SupportRequest;
import com.horizonenergy.backend.model.PartnerOrder;
import com.horizonenergy.backend.dto.CreateUserRequest;
import com.horizonenergy.backend.dto.UserResponse;
import com.horizonenergy.backend.service.UserService;
import com.horizonenergy.backend.service.ProductService;
import com.horizonenergy.backend.service.OrderService;
import com.horizonenergy.backend.service.QuoteService;
import com.horizonenergy.backend.service.ReservationService;
import com.horizonenergy.backend.service.CommentService;
import com.horizonenergy.backend.service.SupportRequestService;
import com.horizonenergy.backend.service.PartnerService;
import com.horizonenergy.backend.service.PartnerOrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.validation.BindingResult;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.List;
import java.util.ArrayList;
import com.horizonenergy.backend.model.SupportPriority;
import com.horizonenergy.backend.model.SupportCategory;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private UserService userService;

    @Autowired
    private ProductService productService;

    @Autowired
    private OrderService orderService;

    @Autowired
    private QuoteService quoteService;

    @Autowired
    private ReservationService reservationService;

    @Autowired
    private CommentService commentService;

    @Autowired
    private SupportRequestService supportRequestService;

    @Autowired
    private PartnerService partnerService;

    @Autowired
    private PartnerOrderService partnerOrderService;

    @PostMapping("/products/{id}/image")
    public ResponseEntity<?> uploadProductImage(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
            }
            String baseDir = "backend/uploads/products";
            java.io.File dir = new java.io.File(baseDir);
            if (!dir.exists()) dir.mkdirs();
            String filename = "product-" + id + "-" + System.currentTimeMillis() + "-" + file.getOriginalFilename();
            java.nio.file.Path target = java.nio.file.Paths.get(baseDir, filename).toAbsolutePath();
            java.nio.file.Files.copy(file.getInputStream(), target);
            String url = "/uploads/products/" + filename;
            Product product = productService.getProductById(id).orElse(null);
            if (product == null) return ResponseEntity.notFound().build();
            product.setImage(url);
            productService.saveProduct(product);
            return ResponseEntity.ok(Map.of("message", "Image uploaded", "url", url));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    // Dashboard Statistics
    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            
            // Get real data from database
            long totalUsers = userService.getTotalUserCount();
            long totalOrders = orderService.getTotalOrderCount();
            long totalPartners = partnerService.getTotalPartnerCount();
            long totalProducts = productService.getTotalProductCount();
            long totalQuotes = quoteService.getTotalQuoteCount();
            long totalReservations = reservationService.getTotalReservationCount();
            long totalComments = commentService.getTotalCommentCount();
            long totalSupportRequests = supportRequestService.getTotalSupportRequestCount();
            
            // Calculate revenue from completed orders
            BigDecimal totalRevenue = orderService.getTotalRevenue();
            
            // Get pending counts
            long pendingOrders = orderService.getPendingOrderCount();
            long pendingQuotes = quoteService.getPendingQuoteCount();
            long pendingReservations = reservationService.getPendingReservationCount();
            long pendingComments = commentService.getPendingCommentCount();
            long openSupportRequests = supportRequestService.getOpenSupportRequestCount();
            long lowStockProducts = productService.getLowStockProductCount();
            
            stats.put("totalUsers", totalUsers);
            stats.put("totalOrders", totalOrders);
            stats.put("totalPartners", totalPartners);
            stats.put("totalProducts", totalProducts);
            stats.put("totalQuotes", totalQuotes);
            stats.put("totalReservations", totalReservations);
            stats.put("totalComments", totalComments);
            stats.put("totalSupportRequests", totalSupportRequests);
            stats.put("totalRevenue", totalRevenue);
            stats.put("pendingOrders", pendingOrders);
            stats.put("completedOrders", orderService.getCompletedOrderCount());
            stats.put("pendingQuotes", pendingQuotes);
            stats.put("pendingReservations", pendingReservations);
            stats.put("pendingComments", pendingComments);
            stats.put("openSupportRequests", openSupportRequests);
            stats.put("lowStockProducts", lowStockProducts);
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Failed to get dashboard stats: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // User Management
    @GetMapping("/users")
    public ResponseEntity<Map<String, Object>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            List<User> users = userService.getAllUsers();
            
            // Simple pagination implementation
            int start = page * size;
            int end = Math.min(start + size, users.size());
            List<User> paginatedUsers = users.subList(start, end);
            
            Map<String, Object> response = new HashMap<>();
            response.put("content", paginatedUsers);
            response.put("totalElements", users.size());
            response.put("totalPages", (int) Math.ceil((double) users.size() / size));
            response.put("size", size);
            response.put("number", page);
            response.put("first", page == 0);
            response.put("last", page >= (users.size() - 1) / size);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        try {
            Optional<User> user = userService.findById(id);
            return user.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/users")
    public ResponseEntity<?> createUser(@Valid @RequestBody CreateUserRequest request, BindingResult bindingResult) {
        try {
            // Validate request
            if (bindingResult.hasErrors()) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "Validation failed");
                
                Map<String, String> fieldErrors = new HashMap<>();
                bindingResult.getFieldErrors().forEach(error -> {
                    fieldErrors.put(error.getField(), error.getDefaultMessage());
                });
                errorResponse.put("fieldErrors", fieldErrors);
                
                return ResponseEntity.badRequest().body(errorResponse);
            }

            // Check if user already exists
            if (userService.findByEmail(request.getEmail()) != null) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "User already exists with email: " + request.getEmail());
                errorResponse.put("fieldErrors", Map.of("email", "Email already exists"));
                return ResponseEntity.badRequest().body(errorResponse);
            }

            // Create user
            UserResponse createdUser = userService.createUserFromRequest(request);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "User created successfully");
            response.put("user", createdUser);
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
            
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to create user: " + e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody User updatedUser) {
        try {
            User savedUser = userService.updateUser(id, updatedUser);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "User updated successfully");
            response.put("user", savedUser);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update user: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            userService.deleteUser(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "User deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete user: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/users/{id}/block")
    public ResponseEntity<?> blockUser(@PathVariable Long id) {
        try {
            User user = userService.findById(id).orElse(null);
            if (user == null) {
                return ResponseEntity.notFound().build();
            }
            user.setBlocked(true);
            userService.saveUser(user);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "User blocked successfully");
            response.put("user", user);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to block user: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/users/{id}/unblock")
    public ResponseEntity<?> unblockUser(@PathVariable Long id) {
        try {
            User user = userService.findById(id).orElse(null);
            if (user == null) {
                return ResponseEntity.notFound().build();
            }
            user.setBlocked(false);
            userService.saveUser(user);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "User unblocked successfully");
            response.put("user", user);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to unblock user: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> updateUserRole(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String roleStr = request.get("role");
            if (roleStr == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Role is required");
                return ResponseEntity.badRequest().body(error);
            }
            User user = userService.findById(id).orElse(null);
            if (user == null) {
                return ResponseEntity.notFound().build();
            }
            user.setRole(Enum.valueOf(com.horizonenergy.backend.model.Role.class, roleStr.toUpperCase()));
            userService.saveUser(user);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "User role updated successfully");
            response.put("user", user);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update user role: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Product Management
    @GetMapping("/products")
    public ResponseEntity<Map<String, Object>> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            List<Product> products = productService.getApprovedProducts();
            
            // Simple pagination implementation
            int start = page * size;
            int end = Math.min(start + size, products.size());
            List<Product> paginatedProducts = products.subList(start, end);
            
            Map<String, Object> response = new HashMap<>();
            response.put("content", paginatedProducts);
            response.put("totalElements", products.size());
            response.put("totalPages", (int) Math.ceil((double) products.size() / size));
            response.put("size", size);
            response.put("number", page);
            response.put("first", page == 0);
            response.put("last", page >= (products.size() - 1) / size);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        try {
            Optional<Product> product = productService.getProductById(id);
            return product.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/products")
    public ResponseEntity<?> createProduct(@RequestBody Product product) {
        try {
            System.out.println("Received product data: " + product);
            
            // Validate required fields
            if (product.getName() == null || product.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Product name is required"));
            }
            if (product.getPrice() == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Product price is required"));
            }
            if (product.getImage() == null || product.getImage().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Product image is required"));
            }
            if (product.getTag() == null || product.getTag().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Product tag is required"));
            }
            if (product.getPath() == null || product.getPath().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Product path is required"));
            }
            if (product.getStockQuantity() == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Product stock quantity is required"));
            }
            
            // Ensure product is not deleted when created
            product.setDeleted(false);
            
            Product savedProduct = productService.createProduct(product);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Product created successfully");
            response.put("product", savedProduct);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Error creating product: " + e.getMessage());
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create product: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/products/all")
    public ResponseEntity<?> getAllProducts() {
        try {
            List<Product> products = productService.getAllProducts();
            Map<String, Object> response = new HashMap<>();
            response.put("content", products);
            response.put("totalElements", products.size());
            response.put("totalPages", 1);
            response.put("size", products.size());
            response.put("number", 0);
            response.put("first", true);
            response.put("last", true);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to get products: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/products/deleted")
    public ResponseEntity<?> getDeletedProducts() {
        try {
            List<Product> products = productService.getDeletedProducts();
            Map<String, Object> response = new HashMap<>();
            response.put("content", products);
            response.put("totalElements", products.size());
            response.put("totalPages", 1);
            response.put("size", products.size());
            response.put("number", 0);
            response.put("first", true);
            response.put("last", true);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to get deleted products: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        try {
            productService.deleteProduct(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Product deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete product: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/products/{id}/restore")
    public ResponseEntity<?> restoreProduct(@PathVariable Long id) {
        try {
            Product restoredProduct = productService.restoreProduct(id);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Product restored successfully");
            response.put("product", restoredProduct);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to restore product: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/products/{id}/permanent")
    public ResponseEntity<?> permanentlyDeleteProduct(@PathVariable Long id) {
        try {
            productService.permanentlyDeleteProduct(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Product permanently deleted");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to permanently delete product: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<?> updateProduct(@PathVariable Long id, @RequestBody Product updatedProduct) {
        try {
            Product savedProduct = productService.updateProduct(id, updatedProduct);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Product updated successfully");
            response.put("product", savedProduct);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update product: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/products/{id}/status")
    public ResponseEntity<?> updateProductStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String statusStr = request.get("status");
            if (statusStr == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "status is required"));
            }
            ProductStatus status = ProductStatus.valueOf(statusStr.toUpperCase());
            Product p = productService.updateStatus(id, status);
            return ResponseEntity.ok(Map.of("message", "Status updated", "product", p));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/products/{id}/stock")
    public ResponseEntity<?> updateProductStock(@PathVariable Long id, @RequestBody Map<String, Integer> request) {
        try {
            Integer stockQuantity = request.get("stockQuantity");
            if (stockQuantity == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Stock quantity is required");
                return ResponseEntity.badRequest().body(error);
            }
            Product updatedProduct = productService.updateStock(id, stockQuantity);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Product stock updated successfully");
            response.put("product", updatedProduct);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update product stock: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Partner Orders Management
    @GetMapping("/partner-orders")
    public ResponseEntity<Map<String, Object>> getAllPartnerOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            List<PartnerOrder> orders = partnerOrderService.getAllPartnerOrders();
            
            // Simple pagination implementation
            int start = page * size;
            int end = Math.min(start + size, orders.size());
            List<PartnerOrder> paginatedOrders = orders.subList(start, end);
            
            Map<String, Object> response = new HashMap<>();
            response.put("content", paginatedOrders);
            response.put("totalElements", orders.size());
            response.put("totalPages", (int) Math.ceil((double) orders.size() / size));
            response.put("size", size);
            response.put("number", page);
            response.put("first", page == 0);
            response.put("last", page >= (orders.size() - 1) / size);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Order Management
    @GetMapping("/orders")
    public ResponseEntity<Map<String, Object>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            List<Order> orders = orderService.getAllOrders();
            
            // Simple pagination implementation
            int start = page * size;
            int end = Math.min(start + size, orders.size());
            List<Order> paginatedOrders = orders.subList(start, end);
            
            Map<String, Object> response = new HashMap<>();
            response.put("content", paginatedOrders);
            response.put("totalElements", orders.size());
            response.put("totalPages", (int) Math.ceil((double) orders.size() / size));
            response.put("size", size);
            response.put("number", page);
            response.put("first", page == 0);
            response.put("last", page >= (orders.size() - 1) / size);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long id) {
        try {
            Optional<Order> order = orderService.getOrderById(id);
            return order.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            if (status == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Status is required");
                return ResponseEntity.badRequest().body(error);
            }

            OrderStatus orderStatus = OrderStatus.valueOf(status.toUpperCase());
            Order updatedOrder = orderService.updateOrderStatus(id, orderStatus);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Order status updated successfully");
            response.put("order", updatedOrder);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update order status: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Payment Status Management
    @PutMapping("/orders/{id}/payment-status")
    public ResponseEntity<?> updatePaymentStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String paymentStatus = request.get("paymentStatus");
            if (paymentStatus == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Payment status is required");
                return ResponseEntity.badRequest().body(error);
            }

            Order updatedOrder = orderService.updatePaymentStatus(id, paymentStatus);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Payment status updated successfully");
            response.put("order", updatedOrder);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update payment status: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Quote Management
    @GetMapping("/quotes")
    public ResponseEntity<Map<String, Object>> getAllQuotes(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            List<Quote> quotes = quoteService.getAllQuotes();
            
            // Simple pagination implementation
            int start = page * size;
            int end = Math.min(start + size, quotes.size());
            List<Quote> paginatedQuotes = quotes.subList(start, end);
            
            Map<String, Object> response = new HashMap<>();
            response.put("content", paginatedQuotes);
            response.put("totalElements", quotes.size());
            response.put("totalPages", (int) Math.ceil((double) quotes.size() / size));
            response.put("size", size);
            response.put("number", page);
            response.put("first", page == 0);
            response.put("last", page >= (quotes.size() - 1) / size);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/quotes/{id}")
    public ResponseEntity<Quote> getQuoteById(@PathVariable Long id) {
        try {
            Optional<Quote> quote = quoteService.getQuoteById(id);
            return quote.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/quotes/{id}")
    public ResponseEntity<?> updateQuote(@PathVariable Long id, @RequestBody Quote updatedQuote) {
        try {
            Quote savedQuote = quoteService.updateQuote(id, updatedQuote);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Quote updated successfully");
            response.put("quote", savedQuote);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update quote: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Reservation Management
    @GetMapping("/reservations")
    public ResponseEntity<Map<String, Object>> getAllReservations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            List<Reservation> reservations = reservationService.getAllReservations();
            
            // Simple pagination implementation
            int start = page * size;
            int end = Math.min(start + size, reservations.size());
            List<Reservation> paginatedReservations = reservations.subList(start, end);
            
            Map<String, Object> response = new HashMap<>();
            response.put("content", paginatedReservations);
            response.put("totalElements", reservations.size());
            response.put("totalPages", (int) Math.ceil((double) reservations.size() / size));
            response.put("size", size);
            response.put("number", page);
            response.put("first", page == 0);
            response.put("last", page >= (reservations.size() - 1) / size);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/reservations/{id}")
    public ResponseEntity<Reservation> getReservationById(@PathVariable Long id) {
        try {
            Optional<Reservation> reservation = reservationService.getReservationById(id);
            return reservation.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/reservations/{id}")
    public ResponseEntity<?> updateReservation(@PathVariable Long id, @RequestBody Reservation updatedReservation) {
        try {
            Reservation savedReservation = reservationService.updateReservation(id, updatedReservation);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Reservation updated successfully");
            response.put("reservation", savedReservation);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update reservation: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Comment Management
    @GetMapping("/comments")
    public ResponseEntity<Map<String, Object>> getAllComments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            List<Comment> comments = commentService.getAllComments();
            
            // Simple pagination implementation
            int start = page * size;
            int end = Math.min(start + size, comments.size());
            List<Comment> paginatedComments = comments.subList(start, end);
            
            Map<String, Object> response = new HashMap<>();
            response.put("content", paginatedComments);
            response.put("totalElements", comments.size());
            response.put("totalPages", (int) Math.ceil((double) comments.size() / size));
            response.put("size", size);
            response.put("number", page);
            response.put("first", page == 0);
            response.put("last", page >= (comments.size() - 1) / size);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/comments/{id}")
    public ResponseEntity<Comment> getCommentById(@PathVariable Long id) {
        try {
            Optional<Comment> comment = commentService.getCommentById(id);
            return comment.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/comments/{id}/status")
    public ResponseEntity<?> updateCommentStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            if (status == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Status is required");
                return ResponseEntity.badRequest().body(error);
            }

            Comment updatedComment = commentService.updateCommentStatus(id, status);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Comment status updated successfully");
            response.put("comment", updatedComment);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update comment status: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/comments/{id}")
    public ResponseEntity<?> deleteComment(@PathVariable Long id) {
        try {
            commentService.deleteComment(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Comment deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete comment: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Support Request Management
    @GetMapping("/support-requests")
    public ResponseEntity<Map<String, Object>> getAllSupportRequests(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            List<SupportRequest> supportRequests = supportRequestService.getAllSupportRequests();
            
            // Simple pagination implementation
            int start = page * size;
            int end = Math.min(start + size, supportRequests.size());
            List<SupportRequest> paginatedSupportRequests = supportRequests.subList(start, end);
            
            Map<String, Object> response = new HashMap<>();
            response.put("content", paginatedSupportRequests);
            response.put("totalElements", supportRequests.size());
            response.put("totalPages", (int) Math.ceil((double) supportRequests.size() / size));
            response.put("size", size);
            response.put("number", page);
            response.put("first", page == 0);
            response.put("last", page >= (supportRequests.size() - 1) / size);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/support-requests/{id}")
    public ResponseEntity<SupportRequest> getSupportRequestById(@PathVariable Long id) {
        try {
            Optional<SupportRequest> supportRequest = supportRequestService.getSupportRequestById(id);
            return supportRequest.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/support-requests/{id}")
    public ResponseEntity<?> updateSupportRequest(@PathVariable Long id, @RequestBody SupportRequest updatedSupportRequest) {
        try {
            SupportRequest savedSupportRequest = supportRequestService.updateSupportRequest(id, updatedSupportRequest);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Support request updated successfully");
            response.put("supportRequest", savedSupportRequest);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update support request: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Notification endpoints
    @PostMapping("/notifications/send")
    public ResponseEntity<?> sendNotification(@RequestBody Map<String, Object> request) {
        try {
            // In a real implementation, you'd have a notification service
            Map<String, String> response = new HashMap<>();
            response.put("message", "Notification sent successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to send notification: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/notifications/bulk-send")
    public ResponseEntity<?> sendBulkNotification(@RequestBody Map<String, Object> request) {
        try {
            // In a real implementation, you'd have a notification service
            Map<String, String> response = new HashMap<>();
            response.put("message", "Bulk notifications sent successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to send bulk notifications: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Support Request Priority and Category Updates
    @PutMapping("/support-requests/{id}/priority")
    public ResponseEntity<?> updateSupportRequestPriority(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String priority = request.get("priority");
            if (priority == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Priority is required");
                return ResponseEntity.badRequest().body(error);
            }

            SupportRequest updatedRequest = supportRequestService.updatePriority(id, SupportPriority.valueOf(priority.toUpperCase()));
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Priority updated successfully");
            response.put("supportRequest", updatedRequest);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update priority: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/support-requests/{id}/category")
    public ResponseEntity<?> updateSupportRequestCategory(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String category = request.get("category");
            if (category == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Category is required");
                return ResponseEntity.badRequest().body(error);
            }

            SupportRequest updatedRequest = supportRequestService.updateCategory(id, SupportCategory.valueOf(category.toUpperCase()));
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Category updated successfully");
            response.put("supportRequest", updatedRequest);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update category: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Exports
    @GetMapping(value = "/exports/users.csv", produces = "text/csv")
    public ResponseEntity<String> exportUsersCsv() {
        StringBuilder csv = new StringBuilder();
        csv.append("id,firstName,lastName,email,companyName,phone,role,createdAt\n");
        for (User u : userService.getAllUsers()) {
            csv.append(u.getId()).append(',')
               .append(s(u.getFirstName())).append(',')
               .append(s(u.getLastName())).append(',')
               .append(s(u.getEmail())).append(',')
               .append(s(u.getCompanyName())).append(',')
               .append(s(u.getPhoneNumber())).append(',')
               .append(u.getRole() != null ? u.getRole().name() : "").append(',')
               .append(u.getCreatedAt() != null ? u.getCreatedAt() : "")
               .append('\n');
        }
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=users.csv");
        headers.setContentType(MediaType.valueOf("text/csv"));
        return ResponseEntity.ok().headers(headers).body(csv.toString());
    }

    @GetMapping(value = "/exports/revenue.csv", produces = "text/csv")
    public ResponseEntity<String> exportRevenueCsv() {
        StringBuilder csv = new StringBuilder();
        csv.append("orderId,orderNumber,userEmail,status,totalAmount,createdAt\n");
        for (Order o : orderService.getAllOrders()) {
            csv.append(o.getId()).append(',')
               .append(s(o.getOrderNumber())).append(',')
               .append(o.getUser() != null ? s(o.getUser().getEmail()) : "").append(',')
               .append(o.getStatus() != null ? o.getStatus().name() : "").append(',')
               .append(o.getTotalAmount() != null ? o.getTotalAmount() : "0").append(',')
               .append(o.getCreatedAt() != null ? o.getCreatedAt() : "")
               .append('\n');
        }
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=revenue.csv");
        headers.setContentType(MediaType.valueOf("text/csv"));
        return ResponseEntity.ok().headers(headers).body(csv.toString());
    }

    private String s(Object v) {
        if (v == null) return "";
        String str = v.toString().replace("\"", "\'");
        if (str.contains(",") || str.contains("\n") || str.contains("\r")) {
            return '"' + str.replace("\"", "\"\"") + '"';
        }
        return str;
    }

    // Enhanced Dashboard Statistics
    @GetMapping("/dashboard/enhanced-stats")
    public ResponseEntity<Map<String, Object>> getEnhancedDashboardStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            
            // Get real data from database
            long totalUsers = userService.getTotalUserCount();
            long totalOrders = orderService.getTotalOrderCount();
            long totalPartners = partnerService.getTotalPartnerCount();
            long totalProducts = productService.getTotalProductCount();
            long totalQuotes = quoteService.getTotalQuoteCount();
            long totalReservations = reservationService.getTotalReservationCount();
            long totalComments = commentService.getTotalCommentCount();
            long totalSupportRequests = supportRequestService.getTotalSupportRequestCount();
            
            // Calculate revenue from completed orders
            BigDecimal totalRevenue = orderService.getTotalRevenue();
            
            // Get pending counts
            long pendingOrders = orderService.getPendingOrderCount();
            long pendingQuotes = quoteService.getPendingQuoteCount();
            long pendingReservations = reservationService.getPendingReservationCount();
            long pendingComments = commentService.getPendingCommentCount();
            long openSupportRequests = supportRequestService.getOpenSupportRequestCount();
            long lowStockProducts = productService.getLowStockProductCount();
            
            stats.put("totalUsers", totalUsers);
            stats.put("totalOrders", totalOrders);
            stats.put("totalPartners", totalPartners);
            stats.put("totalProducts", totalProducts);
            stats.put("totalQuotes", totalQuotes);
            stats.put("totalReservations", totalReservations);
            stats.put("totalComments", totalComments);
            stats.put("totalSupportRequests", totalSupportRequests);
            stats.put("totalRevenue", totalRevenue);
            stats.put("pendingOrders", pendingOrders);
            stats.put("completedOrders", orderService.getCompletedOrderCount());
            stats.put("pendingQuotes", pendingQuotes);
            stats.put("pendingReservations", pendingReservations);
            stats.put("pendingComments", pendingComments);
            stats.put("openSupportRequests", openSupportRequests);
            stats.put("lowStockProducts", lowStockProducts);
            
            // Additional statistics
            stats.put("monthlyRevenue", orderService.getMonthlyRevenue());
            stats.put("monthlyOrders", orderService.getMonthlyOrderCount());
            stats.put("monthlyUsers", userService.getMonthlyUserCount());
            stats.put("averageOrderValue", orderService.getAverageOrderValue());
            stats.put("topSellingProducts", productService.getTopSellingProducts());
            stats.put("recentActivity", getRecentActivity());
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Failed to get enhanced dashboard stats: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Analytics summary
    @GetMapping("/analytics/summary")
    public ResponseEntity<Map<String, Object>> getAnalyticsSummary() {
        try {
            Map<String, Object> analytics = new HashMap<>();
            analytics.put("monthlyRevenue", orderService.getMonthlyRevenue());
            analytics.put("monthlyOrders", orderService.getMonthlyOrderCount());
            analytics.put("monthlyUsers", userService.getMonthlyUserCount());
            analytics.put("averageOrderValue", orderService.getAverageOrderValue());
            analytics.put("topSellingProducts", productService.getTopSellingProducts());
            return ResponseEntity.ok(analytics);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    private List<String> getRecentActivity() {
        List<String> activities = new ArrayList<>();
        try {
            // Get recent orders
            List<Order> recentOrders = orderService.getRecentOrders(5);
            for (Order order : recentOrders) {
                activities.add("New order #" + order.getId() + " from " + order.getUser().getFirstName() + " " + order.getUser().getLastName());
            }
            
            // Get recent comments
            List<Comment> recentComments = commentService.getRecentComments(3);
            for (Comment comment : recentComments) {
                activities.add("New comment from " + comment.getUser().getFirstName() + " " + comment.getUser().getLastName());
            }
            
            // Get recent support requests
            List<SupportRequest> recentSupport = supportRequestService.getRecentSupportRequests(3);
            for (SupportRequest support : recentSupport) {
                activities.add("New support request: " + support.getSubject());
            }
            
        } catch (Exception e) {
            activities.add("Error loading recent activity");
        }
        return activities;
    }
} 