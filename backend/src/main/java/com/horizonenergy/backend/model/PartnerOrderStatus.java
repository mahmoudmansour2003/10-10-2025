package com.horizonenergy.backend.model;

public enum PartnerOrderStatus {
    PENDING,        // Order placed, awaiting partner confirmation
    CONFIRMED,      // Partner confirmed the order
    IN_PROGRESS,    // Work in progress
    COMPLETED,      // Order completed
    CANCELLED,      // Order cancelled
    DISPUTED,       // Order disputed
    REFUNDED        // Order refunded
}
