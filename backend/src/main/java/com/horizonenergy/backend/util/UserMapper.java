package com.horizonenergy.backend.util;

import com.horizonenergy.backend.model.User;
import com.horizonenergy.backend.dto.UserResponse;

public class UserMapper {
    
    public static UserResponse toUserResponse(User user) {
        if (user == null) {
            return null;
        }
        
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setEmail(user.getEmail());
        response.setCompanyName(user.getCompanyName());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setRole(user.getRole());
        response.setInstallerCertificationNumber(user.getInstallerCertificationNumber());
        response.setPrimaryServiceArea(user.getPrimaryServiceArea());
        response.setYearsOfExperience(user.getYearsOfExperience());
        response.setPrimaryDistributionRegion(user.getPrimaryDistributionRegion());
        response.setEstimatedAnnualSalesVolume(user.getEstimatedAnnualSalesVolume());
        response.setNumberOfActiveClients(user.getNumberOfActiveClients());
        response.setAreaOfInterest(user.getAreaOfInterest());
        response.setEstimatedInvestmentCapital(user.getEstimatedInvestmentCapital());
        response.setPreferredContactMethod(user.getPreferredContactMethod());
        response.setEmailVerified(user.isEmailVerified());
        response.setBlocked(user.isBlocked());
        response.setProfileImageUrl(user.getProfileImageUrl());
        response.setCreatedAt(user.getCreatedAt());
        response.setUpdatedAt(user.getUpdatedAt());
        
        return response;
    }
}
