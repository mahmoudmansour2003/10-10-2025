package com.horizonenergy.backend.model;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByActiveTrue();
    List<Product> findByStatus(ProductStatus status);
    List<Product> findByProductType(ProductType productType);
    List<Product> findByTag(String tag);
    List<Product> findByAvailableForPurchaseTrue();
    List<Product> findByAvailableForReservationTrue();
    
    // Soft delete methods
    List<Product> findByDeletedFalse();
    List<Product> findByDeletedTrue();
    List<Product> findByActiveTrueAndDeletedFalse();
    List<Product> findByStatusAndDeletedFalse(ProductStatus status);
    
    // Admin dashboard methods
    long countByStockQuantityLessThan(int quantity);
    long countByDeletedFalse();
    long countByDeletedTrue();

    @Query("SELECT p FROM Product p WHERE p.active = true AND p.status = com.horizonenergy.backend.model.ProductStatus.APPROVED " +
            "AND p.deleted = false " +
            "AND (:q IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%')) " +
            "OR LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%'))) " +
            "AND (:min IS NULL OR p.price >= :min) " +
            "AND (:max IS NULL OR p.price <= :max)")
    List<Product> searchActiveProducts(
            @Param("q") String q,
            @Param("min") BigDecimal min,
            @Param("max") BigDecimal max);
}