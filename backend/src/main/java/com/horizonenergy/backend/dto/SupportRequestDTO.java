package com.horizonenergy.backend.dto;

import com.horizonenergy.backend.model.SupportCategory;
import com.horizonenergy.backend.model.SupportPriority;

public class SupportRequestDTO {
    private Long userId;
    private String subject;
    private String description;
    private SupportPriority priority;
    private SupportCategory category;

    // Default constructor
    public SupportRequestDTO() {}

    // Constructor with all fields
    public SupportRequestDTO(Long userId, String subject, String description, SupportPriority priority, SupportCategory category) {
        this.userId = userId;
        this.subject = subject;
        this.description = description;
        this.priority = priority;
        this.category = category;
    }

    // Getters and setters
    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public SupportPriority getPriority() {
        return priority;
    }

    public void setPriority(SupportPriority priority) {
        this.priority = priority;
    }

    public SupportCategory getCategory() {
        return category;
    }

    public void setCategory(SupportCategory category) {
        this.category = category;
    }
}
