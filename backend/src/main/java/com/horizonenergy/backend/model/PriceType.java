package com.horizonenergy.backend.model;

public enum PriceType {
    FIXED,              // Fixed price
    HOURLY,             // Per hour rate
    PER_SQUARE_FOOT,    // Per square foot
    PER_UNIT,           // Per unit/device
    PERCENTAGE,         // Percentage of project value
    CUSTOM,             // Custom pricing
    FREE,               // Free service
    QUOTE_ONLY          // Quote required
}
