package com.horizonenergy.backend.model;

public enum NewsStatus {
    DRAFT,      // Article is being written/edited
    PUBLISHED,  // Article is live and visible to users
    ARCHIVED,   // Article is no longer active but preserved
    SCHEDULED   // Article is scheduled for future publication
}
