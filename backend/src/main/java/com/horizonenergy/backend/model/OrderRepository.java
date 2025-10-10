package com.horizonenergy.backend.model;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserId(Long userId);
    List<Order> findByUser(User user);
    void deleteByUser(User user);
    List<Order> findByStatus(OrderStatus status);
    List<Order> findByPaymentStatus(String paymentStatus);
    Optional<Order> findByTrackingNumber(String trackingNumber);
    
    // Admin dashboard methods
    long countByStatus(OrderStatus status);
    long countByCreatedAtAfter(LocalDateTime date);
    
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.paymentStatus IN ('COMPLETED', 'PENDING')")
    BigDecimal getTotalRevenue();
    
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.createdAt >= :date AND o.paymentStatus = 'COMPLETED'")
    BigDecimal getRevenueAfter(@Param("date") LocalDateTime date);
    
    @Query("SELECT COALESCE(AVG(o.totalAmount), 0) FROM Order o WHERE o.paymentStatus = 'COMPLETED'")
    BigDecimal getAverageOrderValue();
    
    @Query("SELECT o FROM Order o ORDER BY o.createdAt DESC")
    List<Order> findTop5ByOrderByCreatedAtDesc();
}