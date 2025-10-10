package com.horizonenergy.backend.model;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClientInquiryRepository extends JpaRepository<ClientInquiry, Long> {
    
    // Find inquiries by offer
    Page<ClientInquiry> findByOfferId(Long offerId, Pageable pageable);
    List<ClientInquiry> findByOfferId(Long offerId);
    
    // Find inquiries by partner (through offer)
    @Query("SELECT i FROM ClientInquiry i JOIN i.offer o WHERE o.partner.id = :partnerId")
    Page<ClientInquiry> findByPartnerId(@Param("partnerId") Long partnerId, Pageable pageable);
    
    // Find inquiries by client
    Page<ClientInquiry> findByClientId(Long clientId, Pageable pageable);
    List<ClientInquiry> findByClientId(Long clientId);
    
    // Find inquiries by status
    Page<ClientInquiry> findByStatus(InquiryStatus status, Pageable pageable);
    List<ClientInquiry> findByStatus(InquiryStatus status);
    
    // Find inquiries by partner and status
    @Query("SELECT i FROM ClientInquiry i JOIN i.offer o WHERE o.partner.id = :partnerId AND i.status = :status")
    Page<ClientInquiry> findByPartnerIdAndStatus(@Param("partnerId") Long partnerId, 
                                                @Param("status") InquiryStatus status, 
                                                Pageable pageable);
    
    // Find urgent inquiries
    List<ClientInquiry> findByIsUrgentTrue();
    
    // Find new inquiries for partner
    @Query("SELECT i FROM ClientInquiry i JOIN i.offer o WHERE o.partner.id = :partnerId AND i.status = 'NEW'")
    List<ClientInquiry> findNewInquiriesForPartner(@Param("partnerId") Long partnerId);
    
    // Count inquiries by status
    long countByStatus(InquiryStatus status);
    
    // Count inquiries by partner and status
    @Query("SELECT COUNT(i) FROM ClientInquiry i JOIN i.offer o WHERE o.partner.id = :partnerId AND i.status = :status")
    long countByPartnerIdAndStatus(@Param("partnerId") Long partnerId, @Param("status") InquiryStatus status);
}
