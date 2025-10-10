package com.horizonenergy.backend.model;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PartnerOfferRepository extends JpaRepository<PartnerOffer, Long> {
    
    // Find offers by partner
    Page<PartnerOffer> findByPartnerId(Long partnerId, Pageable pageable);
    List<PartnerOffer> findByPartnerId(Long partnerId);
    
    // Find offers by status
    Page<PartnerOffer> findByStatus(OfferStatus status, Pageable pageable);
    List<PartnerOffer> findByStatus(OfferStatus status);
    
    // Find offers by category
    Page<PartnerOffer> findByCategory(OfferCategory category, Pageable pageable);
    List<PartnerOffer> findByCategory(OfferCategory category);
    
    // Find offers by type
    Page<PartnerOffer> findByOfferType(OfferType offerType, Pageable pageable);
    List<PartnerOffer> findByOfferType(OfferType offerType);
    
    // Find approved and active offers for public marketplace
    Page<PartnerOffer> findByStatusAndIsActive(OfferStatus status, Boolean isActive, Pageable pageable);
    List<PartnerOffer> findByStatusAndIsActive(OfferStatus status, Boolean isActive);
    
    // Find offers by partner and status
    List<PartnerOffer> findByPartnerIdAndStatus(Long partnerId, OfferStatus status);
    
    // Search offers by title or description
    @Query("SELECT o FROM PartnerOffer o WHERE " +
           "o.status = 'APPROVED' AND o.isActive = true AND " +
           "(LOWER(o.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(o.description) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<PartnerOffer> searchApprovedOffers(@Param("search") String search, Pageable pageable);
    
    // Find offers by service area (JSON contains)
    @Query("SELECT o FROM PartnerOffer o WHERE " +
           "o.status = 'APPROVED' AND o.isActive = true AND " +
           "o.serviceArea LIKE CONCAT('%', :area, '%')")
    Page<PartnerOffer> findByServiceArea(@Param("area") String area, Pageable pageable);
    
    // Find offers by price range
    @Query("SELECT o FROM PartnerOffer o WHERE " +
           "o.status = 'APPROVED' AND o.isActive = true AND " +
           "o.price BETWEEN :minPrice AND :maxPrice")
    Page<PartnerOffer> findByPriceRange(@Param("minPrice") Double minPrice, 
                                       @Param("maxPrice") Double maxPrice, 
                                       Pageable pageable);
    
    // Count offers by status
    long countByStatus(OfferStatus status);
    long countByPartnerIdAndStatus(Long partnerId, OfferStatus status);
    
    // Find most viewed offers
    Page<PartnerOffer> findByStatusAndIsActiveOrderByViewCountDesc(OfferStatus status, Boolean isActive, Pageable pageable);
    
    // Find recent offers
    Page<PartnerOffer> findByStatusAndIsActiveOrderByCreatedAtDesc(OfferStatus status, Boolean isActive, Pageable pageable);
    
    // Optimized queries with fetch joins to prevent N+1 problems
    @Query("SELECT o FROM PartnerOffer o " +
           "LEFT JOIN FETCH o.partner p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH o.images " +
           "WHERE o.id = :id")
    Optional<PartnerOffer> findByIdWithDetails(@Param("id") Long id);
    
    @Query("SELECT o FROM PartnerOffer o " +
           "LEFT JOIN FETCH o.partner p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH o.images " +
           "WHERE o.partner.id = :partnerId")
    Page<PartnerOffer> findByPartnerIdWithDetails(@Param("partnerId") Long partnerId, Pageable pageable);
    
    @Query("SELECT o FROM PartnerOffer o " +
           "LEFT JOIN FETCH o.partner p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH o.images " +
           "WHERE o.status = :status")
    Page<PartnerOffer> findByStatusWithDetails(@Param("status") OfferStatus status, Pageable pageable);
    
    @Query("SELECT o FROM PartnerOffer o " +
           "LEFT JOIN FETCH o.partner p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH o.images " +
           "WHERE o.status = :status AND o.isActive = :isActive")
    Page<PartnerOffer> findByStatusAndIsActiveWithDetails(@Param("status") OfferStatus status, 
                                                          @Param("isActive") Boolean isActive, 
                                                          Pageable pageable);
    
    @Query("SELECT o FROM PartnerOffer o " +
           "LEFT JOIN FETCH o.partner p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH o.images " +
           "WHERE o.status = 'APPROVED' AND o.isActive = true AND " +
           "(LOWER(o.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(o.description) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<PartnerOffer> searchApprovedOffersWithDetails(@Param("search") String search, Pageable pageable);
}
