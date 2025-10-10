package com.horizonenergy.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;

@Entity
@Table(name = "app_user", indexes = {
		@Index(name = "idx_user_email", columnList = "email"),
		@Index(name = "idx_user_created_at", columnList = "created_at")
	}, uniqueConstraints = {
    @UniqueConstraint(columnNames = "email")
})
@Data
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String firstName;
    private String lastName;
    private String email;
    @JsonIgnoreProperties
    private String password;
    private String companyName;
    private String phoneNumber;

    @Enumerated(EnumType.STRING)
    private Role role;

    // Installer fields
    private String installerCertificationNumber;
    private String primaryServiceArea;
    private Integer yearsOfExperience;

    // Distributor fields
    private String primaryDistributionRegion;
    private String estimatedAnnualSalesVolume;
    private Integer numberOfActiveClients;

    // Financial Customer fields
    private String areaOfInterest;
    private String estimatedInvestmentCapital;
    private String preferredContactMethod;

    // Email verification
    private boolean emailVerified = false;

    // Account status
    private boolean isBlocked = false;

    // Profile image URL (served from local uploads directory)
    private String profileImageUrl;

    // Timestamps
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // JPA Relationships with cascade delete
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonIgnoreProperties("user")
    private List<Order> orders = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonIgnoreProperties("user")
    private List<Comment> comments = new ArrayList<>();


    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonIgnoreProperties("user")
    private List<SupportRequest> supportRequests = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonIgnoreProperties("user")
    private List<Notification> notifications = new ArrayList<>();

    @OneToMany(mappedBy = "performedBy", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonIgnoreProperties("performedBy")
    private List<ActivityLog> activityLogs = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonIgnoreProperties("user")
    private List<EmailVerificationToken> emailVerificationTokens = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonIgnoreProperties("user")
    private List<PasswordResetToken> passwordResetTokens = new ArrayList<>();

    // Explicit getters and setters to ensure compilation
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public String getInstallerCertificationNumber() { return installerCertificationNumber; }
    public void setInstallerCertificationNumber(String installerCertificationNumber) { this.installerCertificationNumber = installerCertificationNumber; }

    public String getPrimaryServiceArea() { return primaryServiceArea; }
    public void setPrimaryServiceArea(String primaryServiceArea) { this.primaryServiceArea = primaryServiceArea; }

    public Integer getYearsOfExperience() { return yearsOfExperience; }
    public void setYearsOfExperience(Integer yearsOfExperience) { this.yearsOfExperience = yearsOfExperience; }

    public String getPrimaryDistributionRegion() { return primaryDistributionRegion; }
    public void setPrimaryDistributionRegion(String primaryDistributionRegion) { this.primaryDistributionRegion = primaryDistributionRegion; }

    public String getEstimatedAnnualSalesVolume() { return estimatedAnnualSalesVolume; }
    public void setEstimatedAnnualSalesVolume(String estimatedAnnualSalesVolume) { this.estimatedAnnualSalesVolume = estimatedAnnualSalesVolume; }

    public Integer getNumberOfActiveClients() { return numberOfActiveClients; }
    public void setNumberOfActiveClients(Integer numberOfActiveClients) { this.numberOfActiveClients = numberOfActiveClients; }

    public String getAreaOfInterest() { return areaOfInterest; }
    public void setAreaOfInterest(String areaOfInterest) { this.areaOfInterest = areaOfInterest; }

    public String getEstimatedInvestmentCapital() { return estimatedInvestmentCapital; }
    public void setEstimatedInvestmentCapital(String estimatedInvestmentCapital) { this.estimatedInvestmentCapital = estimatedInvestmentCapital; }

    public String getPreferredContactMethod() { return preferredContactMethod; }
    public void setPreferredContactMethod(String preferredContactMethod) { this.preferredContactMethod = preferredContactMethod; }

    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }

    public boolean isBlocked() { return isBlocked; }
    public void setBlocked(boolean blocked) { this.isBlocked = blocked; }

    public String getProfileImageUrl() { return profileImageUrl; }
    public void setProfileImageUrl(String profileImageUrl) { this.profileImageUrl = profileImageUrl; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    // Relationship getters and setters
    public List<Order> getOrders() { return orders; }
    public void setOrders(List<Order> orders) { this.orders = orders; }

    public List<Comment> getComments() { return comments; }
    public void setComments(List<Comment> comments) { this.comments = comments; }


    public List<SupportRequest> getSupportRequests() { return supportRequests; }
    public void setSupportRequests(List<SupportRequest> supportRequests) { this.supportRequests = supportRequests; }

    public List<Notification> getNotifications() { return notifications; }
    public void setNotifications(List<Notification> notifications) { this.notifications = notifications; }

    public List<ActivityLog> getActivityLogs() { return activityLogs; }
    public void setActivityLogs(List<ActivityLog> activityLogs) { this.activityLogs = activityLogs; }

    public List<EmailVerificationToken> getEmailVerificationTokens() { return emailVerificationTokens; }
    public void setEmailVerificationTokens(List<EmailVerificationToken> emailVerificationTokens) { this.emailVerificationTokens = emailVerificationTokens; }

    public List<PasswordResetToken> getPasswordResetTokens() { return passwordResetTokens; }
    public void setPasswordResetTokens(List<PasswordResetToken> passwordResetTokens) { this.passwordResetTokens = passwordResetTokens; }
}