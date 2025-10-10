package com.horizonenergy.backend.model;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PartnerRepository extends JpaRepository<Partner, Long> {
    List<Partner> findByStatus(PartnerStatus status);
    List<Partner> findByUserId(Long userId);
    Optional<Partner> findByUserIdAndStatus(Long userId, PartnerStatus status);
    List<Partner> findByBusinessType(String businessType);
    List<Partner> findByStatusAndBusinessType(PartnerStatus status, String businessType);
    
    // Dashboard statistics methods
    long countByStatus(PartnerStatus status);
    
    // Optimized queries with fetch joins to prevent N+1 problems
    @Query("SELECT p FROM Partner p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH p.offers " +
           "LEFT JOIN FETCH p.orders " +
           "WHERE p.id = :id")
    Optional<Partner> findByIdWithDetails(@Param("id") Long id);
    
    @Query("SELECT p FROM Partner p " +
           "LEFT JOIN FETCH p.user " +
           "WHERE p.status = :status")
    List<Partner> findByStatusWithDetails(@Param("status") PartnerStatus status);
    
    @Query("SELECT p FROM Partner p " +
           "LEFT JOIN FETCH p.user " +
           "WHERE p.user.id = :userId")
    List<Partner> findByUserIdWithDetails(@Param("userId") Long userId);
    
    @Query("SELECT p FROM Partner p " +
           "LEFT JOIN FETCH p.user " +
           "WHERE p.businessType = :businessType")
    List<Partner> findByBusinessTypeWithDetails(@Param("businessType") String businessType);

    @Query("SELECT p FROM Partner p WHERE LOWER(p.companyName) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR LOWER(p.businessType) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<Partner> searchPartners(@Param("q") String q);
} 