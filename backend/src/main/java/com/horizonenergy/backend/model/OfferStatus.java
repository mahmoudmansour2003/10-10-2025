package com.horizonenergy.backend.model;

public enum OfferStatus {
    PENDING,        // Awaiting admin approval
    APPROVED,       // Approved and visible to public
    REJECTED,       // Rejected by admin
    SUSPENDED,      // Temporarily suspended
    DRAFT,          // Draft/saved but not submitted
    EXPIRED         // Offer has expired
}
