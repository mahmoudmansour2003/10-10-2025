package com.horizonenergy.backend.model;

public enum InquiryStatus {
    NEW,            // New inquiry, not yet viewed
    VIEWED,         // Partner has viewed the inquiry
    RESPONDED,      // Partner has responded
    IN_PROGRESS,    // Discussion in progress
    QUOTED,         // Quote provided
    APPROVED,       // Approved and converted to order
    REJECTED,       // Rejected by partner
    ACCEPTED,       // Client accepted the offer
    DECLINED,       // Client declined the offer
    COMPLETED,      // Project completed
    CANCELLED       // Inquiry cancelled
}
