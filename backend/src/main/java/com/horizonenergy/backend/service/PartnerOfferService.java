package com.horizonenergy.backend.service;

import com.horizonenergy.backend.model.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@Transactional
public class PartnerOfferService {
    
    @Autowired
    private PartnerOfferRepository partnerOfferRepository;
    
    @Autowired
    private UserService userService;

    @Autowired
    private PartnerOfferImageRepository partnerOfferImageRepository;
    
    // Create a new offer
    public PartnerOffer createOffer(PartnerOffer offer) {
        offer.setCreatedAt(LocalDateTime.now());
        offer.setStatus(OfferStatus.PENDING);
        return partnerOfferRepository.save(offer);
    }
    
    // Update an offer
    public PartnerOffer updateOffer(Long id, PartnerOffer offerDetails) {
        PartnerOffer offer = partnerOfferRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found with id: " + id));
        
        // Update fields
        if (offerDetails.getTitle() != null) {
            offer.setTitle(offerDetails.getTitle());
        }
        if (offerDetails.getDescription() != null) {
            offer.setDescription(offerDetails.getDescription());
        }
        if (offerDetails.getShortDescription() != null) {
            offer.setShortDescription(offerDetails.getShortDescription());
        }
        if (offerDetails.getOfferType() != null) {
            offer.setOfferType(offerDetails.getOfferType());
        }
        if (offerDetails.getCategory() != null) {
            offer.setCategory(offerDetails.getCategory());
        }
        if (offerDetails.getPrice() != null) {
            offer.setPrice(offerDetails.getPrice());
        }
        if (offerDetails.getPriceType() != null) {
            offer.setPriceType(offerDetails.getPriceType());
        }
        if (offerDetails.getServiceArea() != null) {
            offer.setServiceArea(offerDetails.getServiceArea());
        }
        if (offerDetails.getAvailability() != null) {
            offer.setAvailability(offerDetails.getAvailability());
        }
        if (offerDetails.getDeliveryTime() != null) {
            offer.setDeliveryTime(offerDetails.getDeliveryTime());
        }
        if (offerDetails.getWarrantyPeriod() != null) {
            offer.setWarrantyPeriod(offerDetails.getWarrantyPeriod());
        }
        if (offerDetails.getIsActive() != null) {
            offer.setIsActive(offerDetails.getIsActive());
        }
        
        offer.setUpdatedAt(LocalDateTime.now());
        return partnerOfferRepository.save(offer);
    }
    
    // Get offer by ID
    public Optional<PartnerOffer> getOfferById(Long id) {
        return partnerOfferRepository.findByIdWithDetails(id);
    }
    
    // Get offers by partner
    public Page<PartnerOffer> getOffersByPartner(Long partnerId, Pageable pageable) {
        return partnerOfferRepository.findByPartnerIdWithDetails(partnerId, pageable);
    }
    
    // Get offers by status
    public Page<PartnerOffer> getOffersByStatus(OfferStatus status, Pageable pageable) {
        return partnerOfferRepository.findByStatusWithDetails(status, pageable);
    }
    
    // Get approved offers for public marketplace
    public Page<PartnerOffer> getApprovedOffers(Pageable pageable) {
        return partnerOfferRepository.findByStatusAndIsActiveWithDetails(OfferStatus.APPROVED, true, pageable);
    }
    
    // Search offers
    public Page<PartnerOffer> searchOffers(String search, Pageable pageable) {
        return partnerOfferRepository.searchApprovedOffersWithDetails(search, pageable);
    }
    
    // Get offers by category
    public Page<PartnerOffer> getOffersByCategory(OfferCategory category, Pageable pageable) {
        return partnerOfferRepository.findByCategory(category, pageable);
    }
    
    // Get offers by type
    public Page<PartnerOffer> getOffersByType(OfferType offerType, Pageable pageable) {
        return partnerOfferRepository.findByOfferType(offerType, pageable);
    }
    
    // Get offers by service area
    public Page<PartnerOffer> getOffersByServiceArea(String area, Pageable pageable) {
        return partnerOfferRepository.findByServiceArea(area, pageable);
    }
    
    // Get offers by price range
    public Page<PartnerOffer> getOffersByPriceRange(Double minPrice, Double maxPrice, Pageable pageable) {
        return partnerOfferRepository.findByPriceRange(minPrice, maxPrice, pageable);
    }
    
    // Approve offer
    public PartnerOffer approveOffer(Long id, Long approvedById) {
        PartnerOffer offer = partnerOfferRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found with id: " + id));
        
        User approvedBy = userService.getUserById(approvedById);
        if (approvedBy == null) {
            throw new RuntimeException("User not found with id: " + approvedById);
        }
        
        offer.setStatus(OfferStatus.APPROVED);
        offer.setApprovedAt(LocalDateTime.now());
        offer.setApprovedBy(approvedBy);
        offer.setIsActive(true);
        offer.setUpdatedAt(LocalDateTime.now());
        
        return partnerOfferRepository.save(offer);
    }
    
    // Reject offer
    public PartnerOffer rejectOffer(Long id, String rejectionReason, Long reviewedById) {
        PartnerOffer offer = partnerOfferRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found with id: " + id));
        
        offer.setStatus(OfferStatus.REJECTED);
        offer.setRejectionReason(rejectionReason);
        offer.setIsActive(false);
        offer.setUpdatedAt(LocalDateTime.now());
        
        return partnerOfferRepository.save(offer);
    }
    
    // Suspend offer
    public PartnerOffer suspendOffer(Long id, String reason) {
        PartnerOffer offer = partnerOfferRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found with id: " + id));
        
        offer.setStatus(OfferStatus.SUSPENDED);
        offer.setAdminNotes(reason);
        offer.setIsActive(false);
        offer.setUpdatedAt(LocalDateTime.now());
        
        return partnerOfferRepository.save(offer);
    }
    
    // Increment view count
    public void incrementViewCount(Long id) {
        PartnerOffer offer = partnerOfferRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found with id: " + id));
        
        offer.setViewCount(offer.getViewCount() + 1);
        partnerOfferRepository.save(offer);
    }
    
    // Increment inquiry count
    public void incrementInquiryCount(Long id) {
        PartnerOffer offer = partnerOfferRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found with id: " + id));
        
        offer.setInquiryCount(offer.getInquiryCount() + 1);
        partnerOfferRepository.save(offer);
    }

    public void addImageToOffer(Long offerId, String imageUrl, boolean primary) {
        PartnerOffer offer = partnerOfferRepository.findById(offerId)
                .orElseThrow(() -> new RuntimeException("Offer not found with id: " + offerId));
        PartnerOfferImage image = new PartnerOfferImage();
        image.setOffer(offer);
        image.setImageUrl(imageUrl);
        image.setIsPrimary(primary);
        partnerOfferImageRepository.save(image);
    }
    
    // Delete offer
    public void deleteOffer(Long id) {
        partnerOfferRepository.deleteById(id);
    }
    
    // Get statistics
    public long getTotalOffersCount() {
        return partnerOfferRepository.count();
    }
    
    public long getOffersCountByStatus(OfferStatus status) {
        return partnerOfferRepository.countByStatus(status);
    }
    
    public long getOffersCountByPartner(Long partnerId, OfferStatus status) {
        return partnerOfferRepository.countByPartnerIdAndStatus(partnerId, status);
    }
    
    // Get most viewed offers
    public Page<PartnerOffer> getMostViewedOffers(Pageable pageable) {
        return partnerOfferRepository.findByStatusAndIsActiveOrderByViewCountDesc(OfferStatus.APPROVED, true, pageable);
    }
    
    // Get recent offers
    public Page<PartnerOffer> getRecentOffers(Pageable pageable) {
        return partnerOfferRepository.findByStatusAndIsActiveOrderByCreatedAtDesc(OfferStatus.APPROVED, true, pageable);
    }
}
