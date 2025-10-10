package com.horizonenergy.backend.util;

import com.horizonenergy.backend.dto.PartnerOfferResponse;
import com.horizonenergy.backend.dto.PartnerOrderResponse;
import com.horizonenergy.backend.dto.PartnerResponse;
import com.horizonenergy.backend.model.Partner;
import com.horizonenergy.backend.model.PartnerOffer;
import com.horizonenergy.backend.model.PartnerOrder;
import com.horizonenergy.backend.model.User;

public class DTOConverter {
    
    public static PartnerResponse convertToPartnerResponse(Partner partner) {
        if (partner == null) return null;
        
        PartnerResponse response = new PartnerResponse();
        response.setId(partner.getId());
        response.setCompanyName(partner.getCompanyName());
        response.setBusinessType(partner.getBusinessType());
        response.setContactPerson(partner.getContactPerson());
        response.setEmail(partner.getEmail());
        response.setPhoneNumber(partner.getPhoneNumber());
        response.setAddress(partner.getAddress());
        response.setCity(partner.getCity());
        response.setState(partner.getState());
        response.setZipCode(partner.getZipCode());
        response.setCountry(partner.getCountry());
        response.setBusinessDescription(partner.getBusinessDescription());
        response.setExperience(partner.getExperience());
        response.setCertifications(partner.getCertifications());
        response.setReferences(partner.getReferences());
        response.setStatus(partner.getStatus());
        response.setAdminNotes(partner.getAdminNotes());
        response.setCreatedAt(partner.getCreatedAt());
        response.setUpdatedAt(partner.getUpdatedAt());
        response.setReviewedAt(partner.getReviewedAt());
        response.setCompanyLogo(partner.getCompanyLogo());
        response.setWebsite(partner.getWebsite());
        response.setSocialMedia(partner.getSocialMedia());
        response.setServiceAreas(partner.getServiceAreas());
        response.setBusinessHours(partner.getBusinessHours());
        response.setRating(partner.getRating());
        response.setReviewCount(partner.getReviewCount());
        response.setIsFeatured(partner.getIsFeatured());
        response.setIsVerified(partner.getIsVerified());
        
        // User info
        if (partner.getUser() != null) {
            response.setUserId(partner.getUser().getId());
            response.setUserFirstName(partner.getUser().getFirstName());
            response.setUserLastName(partner.getUser().getLastName());
            response.setUserEmail(partner.getUser().getEmail());
        }
        
        // Reviewed by info
        if (partner.getReviewedBy() != null) {
            response.setReviewedById(partner.getReviewedBy().getId());
            response.setReviewedByName(partner.getReviewedBy().getFirstName() + " " + partner.getReviewedBy().getLastName());
        }
        
        // Statistics
        if (partner.getOffers() != null) {
            response.setTotalOffers((long) partner.getOffers().size());
        }
        if (partner.getOrders() != null) {
            response.setTotalOrders((long) partner.getOrders().size());
        }
        
        return response;
    }
    
    public static PartnerOfferResponse convertToPartnerOfferResponse(PartnerOffer offer) {
        if (offer == null) return null;
        
        PartnerOfferResponse response = new PartnerOfferResponse();
        response.setId(offer.getId());
        response.setTitle(offer.getTitle());
        response.setDescription(offer.getDescription());
        response.setShortDescription(offer.getShortDescription());
        response.setOfferType(offer.getOfferType());
        response.setCategory(offer.getCategory());
        response.setPrice(offer.getPrice());
        response.setPriceType(offer.getPriceType());
        response.setServiceArea(offer.getServiceArea());
        response.setAvailability(offer.getAvailability());
        response.setDeliveryTime(offer.getDeliveryTime());
        response.setWarrantyPeriod(offer.getWarrantyPeriod());
        response.setIsActive(offer.getIsActive());
        response.setStatus(offer.getStatus());
        response.setAdminNotes(offer.getAdminNotes());
        response.setRejectionReason(offer.getRejectionReason());
        response.setViewCount(offer.getViewCount());
        response.setInquiryCount(offer.getInquiryCount());
        response.setCreatedAt(offer.getCreatedAt());
        response.setUpdatedAt(offer.getUpdatedAt());
        response.setApprovedAt(offer.getApprovedAt());
        
        // Partner info
        if (offer.getPartner() != null) {
            response.setPartnerId(offer.getPartner().getId());
            response.setPartnerCompanyName(offer.getPartner().getCompanyName());
            response.setPartnerEmail(offer.getPartner().getEmail());
        }
        
        // Approved by info
        if (offer.getApprovedBy() != null) {
            response.setApprovedById(offer.getApprovedBy().getId());
            response.setApprovedByName(offer.getApprovedBy().getFirstName() + " " + offer.getApprovedBy().getLastName());
        }
        
        return response;
    }
    
    public static PartnerOrderResponse convertToPartnerOrderResponse(PartnerOrder order) {
        if (order == null) return null;
        
        PartnerOrderResponse response = new PartnerOrderResponse();
        response.setId(order.getId());
        response.setOrderNumber(order.getOrderNumber());
        response.setTitle(order.getTitle());
        response.setDescription(order.getDescription());
        response.setAmount(order.getAmount());
        response.setCommission(order.getCommission());
        response.setStatus(order.getStatus());
        response.setProjectAddress(order.getProjectAddress());
        response.setProjectDetails(order.getProjectDetails());
        response.setScheduledDate(order.getScheduledDate());
        response.setCompletionDate(order.getCompletionDate());
        response.setClientNotes(order.getClientNotes());
        response.setPartnerNotes(order.getPartnerNotes());
        response.setAdminNotes(order.getAdminNotes());
        response.setCreatedAt(order.getCreatedAt());
        response.setUpdatedAt(order.getUpdatedAt());
        
        // Partner info
        if (order.getPartner() != null) {
            response.setPartnerId(order.getPartner().getId());
            response.setPartnerCompanyName(order.getPartner().getCompanyName());
            response.setPartnerEmail(order.getPartner().getEmail());
        }
        
        // Client info
        if (order.getClient() != null) {
            response.setClientId(order.getClient().getId());
            response.setClientName(order.getClient().getFirstName() + " " + order.getClient().getLastName());
            response.setClientEmail(order.getClient().getEmail());
        }
        
        // Offer info
        if (order.getOffer() != null) {
            response.setOfferId(order.getOffer().getId());
            response.setOfferTitle(order.getOffer().getTitle());
        }
        
        return response;
    }
}
