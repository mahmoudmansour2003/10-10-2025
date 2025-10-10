package com.horizonenergy.backend.model;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PartnerOrderRepository extends JpaRepository<PartnerOrder, Long> {
    
    // Find orders by partner
    Page<PartnerOrder> findByPartnerId(Long partnerId, Pageable pageable);
    List<PartnerOrder> findByPartnerId(Long partnerId);
    
    // Find orders by client
    Page<PartnerOrder> findByClientId(Long clientId, Pageable pageable);
    List<PartnerOrder> findByClientId(Long clientId);
    
    // Find orders by status
    Page<PartnerOrder> findByStatus(PartnerOrderStatus status, Pageable pageable);
    List<PartnerOrder> findByStatus(PartnerOrderStatus status);
    
    // Find orders by partner and status
    List<PartnerOrder> findByPartnerIdAndStatus(Long partnerId, PartnerOrderStatus status);
    
    // Find orders by date range
    List<PartnerOrder> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
    
    // Find orders by partner and date range
    List<PartnerOrder> findByPartnerIdAndCreatedAtBetween(Long partnerId, LocalDateTime startDate, LocalDateTime endDate);
    
    // Calculate total revenue for partner
    @Query("SELECT COALESCE(SUM(o.amount), 0) FROM PartnerOrder o WHERE o.partner.id = :partnerId AND o.status IN ('CONFIRMED', 'IN_PROGRESS', 'COMPLETED')")
    BigDecimal calculateTotalRevenueByPartnerId(@Param("partnerId") Long partnerId);
    
    // Calculate total commission for platform
    @Query("SELECT COALESCE(SUM(o.commission), 0) FROM PartnerOrder o WHERE o.status IN ('CONFIRMED', 'IN_PROGRESS', 'COMPLETED')")
    BigDecimal calculateTotalCommission();
    
    // Optimized queries with fetch joins to prevent N+1 problems
    @Query("SELECT o FROM PartnerOrder o " +
           "LEFT JOIN FETCH o.partner p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH o.client " +
           "LEFT JOIN FETCH o.offer " +
           "WHERE o.id = :id")
    Optional<PartnerOrder> findByIdWithDetails(@Param("id") Long id);
    
    @Query("SELECT o FROM PartnerOrder o " +
           "LEFT JOIN FETCH o.partner p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH o.client " +
           "LEFT JOIN FETCH o.offer " +
           "WHERE o.partner.id = :partnerId")
    Page<PartnerOrder> findByPartnerIdWithDetails(@Param("partnerId") Long partnerId, Pageable pageable);
    
    @Query("SELECT o FROM PartnerOrder o " +
           "LEFT JOIN FETCH o.partner p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH o.client " +
           "LEFT JOIN FETCH o.offer " +
           "WHERE o.client.id = :clientId")
    Page<PartnerOrder> findByClientIdWithDetails(@Param("clientId") Long clientId, Pageable pageable);
    
    @Query("SELECT o FROM PartnerOrder o " +
           "LEFT JOIN FETCH o.partner p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH o.client " +
           "LEFT JOIN FETCH o.offer " +
           "WHERE o.status = :status")
    Page<PartnerOrder> findByStatusWithDetails(@Param("status") PartnerOrderStatus status, Pageable pageable);
    
    @Query("SELECT o FROM PartnerOrder o " +
           "LEFT JOIN FETCH o.partner p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH o.client " +
           "LEFT JOIN FETCH o.offer " +
           "ORDER BY o.createdAt DESC")
    Page<PartnerOrder> findRecentOrdersWithDetails(Pageable pageable);
    
    // Count orders by status
    long countByStatus(PartnerOrderStatus status);
    long countByPartnerIdAndStatus(Long partnerId, PartnerOrderStatus status);
    
    // Find recent orders
    Page<PartnerOrder> findByOrderByCreatedAtDesc(Pageable pageable);
    Page<PartnerOrder> findByPartnerIdOrderByCreatedAtDesc(Long partnerId, Pageable pageable);
}
