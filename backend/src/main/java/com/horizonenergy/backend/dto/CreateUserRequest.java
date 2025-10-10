package com.horizonenergy.backend.dto;

import jakarta.validation.constraints.*;
import com.horizonenergy.backend.model.Role;

public class CreateUserRequest {
    
    @NotBlank(message = "First name is required")
    @Size(min = 2, max = 50, message = "First name must be between 2 and 50 characters")
    private String firstName;
    
    @NotBlank(message = "Last name is required")
    @Size(min = 2, max = 50, message = "Last name must be between 2 and 50 characters")
    private String lastName;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Email must be valid")
    @Size(max = 100, message = "Email must not exceed 100 characters")
    private String email;
    
    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 100, message = "Password must be between 8 and 100 characters")
    @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]", 
             message = "Password must contain at least one uppercase letter, one lowercase letter, one digit, and one special character")
    private String password;
    
    @NotBlank(message = "Company name is required")
    @Size(max = 100, message = "Company name must not exceed 100 characters")
    private String companyName;
    
    @Size(max = 20, message = "Phone number must not exceed 20 characters")
    private String phoneNumber;
    
    @NotNull(message = "Role is required")
    private Role role;
    
    // Optional role-specific fields
    private String installerCertificationNumber;
    private String primaryServiceArea;
    private Integer yearsOfExperience;
    private String primaryDistributionRegion;
    private String estimatedAnnualSalesVolume;
    private Integer numberOfActiveClients;
    private String areaOfInterest;
    private String estimatedInvestmentCapital;
    private String preferredContactMethod;
    private String profileImageUrl;
    
    // Account status fields
    private boolean emailVerified = true; // Admin-created users are auto-verified
    private boolean isBlocked = false;
    
    // Constructors
    public CreateUserRequest() {}
    
    public CreateUserRequest(String firstName, String lastName, String email, String password, 
                           String companyName, Role role) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.password = password;
        this.companyName = companyName;
        this.role = role;
    }
    
    // Getters and Setters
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
    
    public String getProfileImageUrl() { return profileImageUrl; }
    public void setProfileImageUrl(String profileImageUrl) { this.profileImageUrl = profileImageUrl; }
    
    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
    
    public boolean isBlocked() { return isBlocked; }
    public void setBlocked(boolean blocked) { isBlocked = blocked; }
}
