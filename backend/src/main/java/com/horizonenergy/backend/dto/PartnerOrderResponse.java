package com.horizonenergy.backend.dto;

import com.horizonenergy.backend.model.PartnerOrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PartnerOrderResponse {
    private Long id;
    private String orderNumber;
    private String title;
    private String description;
    private BigDecimal amount;
    private BigDecimal commission;
    private PartnerOrderStatus status;
    private String projectAddress;
    private String projectDetails;
    private LocalDateTime scheduledDate;
    private LocalDateTime completionDate;
    private String clientNotes;
    private String partnerNotes;
    private String adminNotes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Partner info (simplified to avoid circular references)
    private Long partnerId;
    private String partnerCompanyName;
    private String partnerEmail;
    
    // Client info (simplified)
    private Long clientId;
    private String clientName;
    private String clientEmail;
    
    // Offer info (simplified)
    private Long offerId;
    private String offerTitle;
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getOrderNumber() { return orderNumber; }
    public void setOrderNumber(String orderNumber) { this.orderNumber = orderNumber; }
    
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    
    public BigDecimal getCommission() { return commission; }
    public void setCommission(BigDecimal commission) { this.commission = commission; }
    
    public PartnerOrderStatus getStatus() { return status; }
    public void setStatus(PartnerOrderStatus status) { this.status = status; }
    
    public String getProjectAddress() { return projectAddress; }
    public void setProjectAddress(String projectAddress) { this.projectAddress = projectAddress; }
    
    public String getProjectDetails() { return projectDetails; }
    public void setProjectDetails(String projectDetails) { this.projectDetails = projectDetails; }
    
    public LocalDateTime getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(LocalDateTime scheduledDate) { this.scheduledDate = scheduledDate; }
    
    public LocalDateTime getCompletionDate() { return completionDate; }
    public void setCompletionDate(LocalDateTime completionDate) { this.completionDate = completionDate; }
    
    public String getClientNotes() { return clientNotes; }
    public void setClientNotes(String clientNotes) { this.clientNotes = clientNotes; }
    
    public String getPartnerNotes() { return partnerNotes; }
    public void setPartnerNotes(String partnerNotes) { this.partnerNotes = partnerNotes; }
    
    public String getAdminNotes() { return adminNotes; }
    public void setAdminNotes(String adminNotes) { this.adminNotes = adminNotes; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    
    public Long getPartnerId() { return partnerId; }
    public void setPartnerId(Long partnerId) { this.partnerId = partnerId; }
    
    public String getPartnerCompanyName() { return partnerCompanyName; }
    public void setPartnerCompanyName(String partnerCompanyName) { this.partnerCompanyName = partnerCompanyName; }
    
    public String getPartnerEmail() { return partnerEmail; }
    public void setPartnerEmail(String partnerEmail) { this.partnerEmail = partnerEmail; }
    
    public Long getClientId() { return clientId; }
    public void setClientId(Long clientId) { this.clientId = clientId; }
    
    public String getClientName() { return clientName; }
    public void setClientName(String clientName) { this.clientName = clientName; }
    
    public String getClientEmail() { return clientEmail; }
    public void setClientEmail(String clientEmail) { this.clientEmail = clientEmail; }
    
    public Long getOfferId() { return offerId; }
    public void setOfferId(Long offerId) { this.offerId = offerId; }
    
    public String getOfferTitle() { return offerTitle; }
    public void setOfferTitle(String offerTitle) { this.offerTitle = offerTitle; }
}
