package com.horizonenergy.backend.dto;

import com.horizonenergy.backend.model.Role;
import java.time.LocalDateTime;

public class UserResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String companyName;
    private String phoneNumber;
    private Role role;
    private String installerCertificationNumber;
    private String primaryServiceArea;
    private Integer yearsOfExperience;
    private String primaryDistributionRegion;
    private String estimatedAnnualSalesVolume;
    private Integer numberOfActiveClients;
    private String areaOfInterest;
    private String estimatedInvestmentCapital;
    private String preferredContactMethod;
    private boolean emailVerified;
    private boolean isBlocked;
    private String profileImageUrl;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Constructors
    public UserResponse() {}
    
    public UserResponse(Long id, String firstName, String lastName, String email, 
                       String companyName, Role role) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.companyName = companyName;
        this.role = role;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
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
    public void setBlocked(boolean blocked) { isBlocked = blocked; }
    
    public String getProfileImageUrl() { return profileImageUrl; }
    public void setProfileImageUrl(String profileImageUrl) { this.profileImageUrl = profileImageUrl; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
