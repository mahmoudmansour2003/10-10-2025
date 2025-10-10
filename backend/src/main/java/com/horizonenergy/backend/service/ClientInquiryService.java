package com.horizonenergy.backend.service;

import com.horizonenergy.backend.model.*;
import com.horizonenergy.backend.model.ClientInquiryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ClientInquiryService {
    
    @Autowired
    private ClientInquiryRepository clientInquiryRepository;
    
    @Autowired
    private PartnerOfferService partnerOfferService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private PartnerOrderService partnerOrderService;
    
    // Create a new inquiry
    public ClientInquiry createInquiry(ClientInquiry inquiry) {
        inquiry.setCreatedAt(LocalDateTime.now());
        inquiry.setStatus(InquiryStatus.NEW);
        
        // Load the offer and client if only IDs are provided
        if (inquiry.getOffer() != null && inquiry.getOffer().getId() != null) {
            PartnerOffer offer = partnerOfferService.getOfferById(inquiry.getOffer().getId())
                    .orElseThrow(() -> new RuntimeException("Offer not found with id: " + inquiry.getOffer().getId()));
            inquiry.setOffer(offer);
        }
        
        if (inquiry.getClient() != null && inquiry.getClient().getId() != null) {
            User client = userService.getUserById(inquiry.getClient().getId());
            if (client == null) {
                throw new RuntimeException("User not found with id: " + inquiry.getClient().getId());
            }
            inquiry.setClient(client);
        }
        
        // Increment inquiry count on the offer
        partnerOfferService.incrementInquiryCount(inquiry.getOffer().getId());
        
        return clientInquiryRepository.save(inquiry);
    }
    
    // Update inquiry
    public ClientInquiry updateInquiry(Long id, ClientInquiry inquiryDetails) {
        ClientInquiry inquiry = clientInquiryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Inquiry not found with id: " + id));
        
        // Update fields
        if (inquiryDetails.getSubject() != null) {
            inquiry.setSubject(inquiryDetails.getSubject());
        }
        if (inquiryDetails.getMessage() != null) {
            inquiry.setMessage(inquiryDetails.getMessage());
        }
        if (inquiryDetails.getClientName() != null) {
            inquiry.setClientName(inquiryDetails.getClientName());
        }
        if (inquiryDetails.getClientEmail() != null) {
            inquiry.setClientEmail(inquiryDetails.getClientEmail());
        }
        if (inquiryDetails.getClientPhone() != null) {
            inquiry.setClientPhone(inquiryDetails.getClientPhone());
        }
        if (inquiryDetails.getProjectAddress() != null) {
            inquiry.setProjectAddress(inquiryDetails.getProjectAddress());
        }
        if (inquiryDetails.getProjectDetails() != null) {
            inquiry.setProjectDetails(inquiryDetails.getProjectDetails());
        }
        if (inquiryDetails.getBudgetRange() != null) {
            inquiry.setBudgetRange(inquiryDetails.getBudgetRange());
        }
        if (inquiryDetails.getTimeline() != null) {
            inquiry.setTimeline(inquiryDetails.getTimeline());
        }
        if (inquiryDetails.getIsUrgent() != null) {
            inquiry.setIsUrgent(inquiryDetails.getIsUrgent());
        }
        
        inquiry.setUpdatedAt(LocalDateTime.now());
        return clientInquiryRepository.save(inquiry);
    }
    
    // Respond to inquiry
    public ClientInquiry respondToInquiry(Long id, String response) {
        ClientInquiry inquiry = clientInquiryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Inquiry not found with id: " + id));
        
        inquiry.setPartnerResponse(response);
        inquiry.setResponseDate(LocalDateTime.now());
        inquiry.setStatus(InquiryStatus.RESPONDED);
        inquiry.setUpdatedAt(LocalDateTime.now());
        
        return clientInquiryRepository.save(inquiry);
    }
    
    // Update inquiry status
    public ClientInquiry updateInquiryStatus(Long id, InquiryStatus status) {
        ClientInquiry inquiry = clientInquiryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Inquiry not found with id: " + id));
        
        inquiry.setStatus(status);
        inquiry.setUpdatedAt(LocalDateTime.now());
        
        return clientInquiryRepository.save(inquiry);
    }
    
    // Get inquiry by ID
    public Optional<ClientInquiry> getInquiryById(Long id) {
        return clientInquiryRepository.findById(id);
    }
    
    // Get inquiries by offer
    public Page<ClientInquiry> getInquiriesByOffer(Long offerId, Pageable pageable) {
        return clientInquiryRepository.findByOfferId(offerId, pageable);
    }
    
    // Get inquiries by partner
    public Page<ClientInquiry> getInquiriesByPartner(Long partnerId, Pageable pageable) {
        return clientInquiryRepository.findByPartnerId(partnerId, pageable);
    }
    
    // Get inquiries by client
    public Page<ClientInquiry> getInquiriesByClient(Long clientId, Pageable pageable) {
        return clientInquiryRepository.findByClientId(clientId, pageable);
    }
    
    // Get inquiries by status
    public Page<ClientInquiry> getInquiriesByStatus(InquiryStatus status, Pageable pageable) {
        return clientInquiryRepository.findByStatus(status, pageable);
    }
    
    // Get inquiries by partner and status
    public Page<ClientInquiry> getInquiriesByPartnerAndStatus(Long partnerId, InquiryStatus status, Pageable pageable) {
        return clientInquiryRepository.findByPartnerIdAndStatus(partnerId, status, pageable);
    }
    
    // Get new inquiries for partner
    public List<ClientInquiry> getNewInquiriesForPartner(Long partnerId) {
        return clientInquiryRepository.findNewInquiriesForPartner(partnerId);
    }
    
    // Get urgent inquiries
    public List<ClientInquiry> getUrgentInquiries() {
        return clientInquiryRepository.findByIsUrgentTrue();
    }
    
    // Mark inquiry as viewed
    public ClientInquiry markAsViewed(Long id) {
        ClientInquiry inquiry = clientInquiryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Inquiry not found with id: " + id));
        
        if (inquiry.getStatus() == InquiryStatus.NEW) {
            inquiry.setStatus(InquiryStatus.VIEWED);
            inquiry.setUpdatedAt(LocalDateTime.now());
            return clientInquiryRepository.save(inquiry);
        }
        
        return inquiry;
    }
    
    // Delete inquiry
    public void deleteInquiry(Long id) {
        clientInquiryRepository.deleteById(id);
    }
    
    // Get statistics
    public long getTotalInquiriesCount() {
        return clientInquiryRepository.count();
    }
    
    public long getInquiriesCountByStatus(InquiryStatus status) {
        return clientInquiryRepository.countByStatus(status);
    }
    
    public long getInquiriesCountByPartner(Long partnerId, InquiryStatus status) {
        return clientInquiryRepository.countByPartnerIdAndStatus(partnerId, status);
    }
    
    // Convert inquiry to order
    public PartnerOrder convertInquiryToOrder(Long inquiryId, BigDecimal amount, String projectAddress, String projectDetails) {
        ClientInquiry inquiry = clientInquiryRepository.findById(inquiryId)
                .orElseThrow(() -> new RuntimeException("Inquiry not found with id: " + inquiryId));
        
        if (inquiry.getStatus() != InquiryStatus.QUOTED) {
            throw new RuntimeException("Inquiry must be in QUOTED status to convert to order");
        }
        
        // Create new partner order
        PartnerOrder order = new PartnerOrder();
        order.setPartner(inquiry.getOffer().getPartner());
        order.setClient(inquiry.getClient());
        order.setOffer(inquiry.getOffer());
        order.setTitle("Order for " + inquiry.getSubject());
        order.setDescription(inquiry.getMessage());
        order.setAmount(amount);
        order.setProjectAddress(projectAddress);
        order.setProjectDetails(projectDetails);
        order.setClientNotes(inquiry.getMessage()); // Use inquiry message as client notes
        order.setStatus(PartnerOrderStatus.PENDING);
        
        // Calculate commission (5% of order amount)
        BigDecimal commission = amount.multiply(new BigDecimal("0.05"));
        order.setCommission(commission);
        
        // Update inquiry status
        inquiry.setStatus(InquiryStatus.APPROVED);
        inquiry.setUpdatedAt(LocalDateTime.now());
        
        // Save both inquiry and order
        clientInquiryRepository.save(inquiry);
        return partnerOrderService.createOrder(order);
    }
}
