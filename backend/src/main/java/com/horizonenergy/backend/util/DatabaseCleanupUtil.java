package com.horizonenergy.backend.util;

import com.horizonenergy.backend.model.User;
import com.horizonenergy.backend.model.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DatabaseCleanupUtil {

    @Autowired
    private UserRepository userRepository;

    public void cleanupDuplicateAdmins() {
        String adminEmail = "admin@horizopenergy.com";
        
        // Find all users with admin email
        List<User> adminUsers = userRepository.findAll().stream()
                .filter(user -> adminEmail.equals(user.getEmail()))
                .toList();
        
        System.out.println("Found " + adminUsers.size() + " users with admin email: " + adminEmail);
        
        if (adminUsers.size() > 1) {
            // Keep the first one, delete the rest
            User keepUser = adminUsers.get(0);
            List<User> toDelete = adminUsers.subList(1, adminUsers.size());
            
            System.out.println("Keeping user ID: " + keepUser.getId());
            System.out.println("Deleting " + toDelete.size() + " duplicate users:");
            
            for (User user : toDelete) {
                System.out.println("  - User ID: " + user.getId() + ", Created: " + user.getCreatedAt());
                userRepository.delete(user);
            }
            
            System.out.println("Cleanup completed successfully!");
        } else {
            System.out.println("No duplicate admin users found.");
        }
    }
    
    public void listAllUsers() {
        List<User> allUsers = userRepository.findAll();
        System.out.println("All users in database:");
        for (User user : allUsers) {
            System.out.println("  - ID: " + user.getId() + 
                             ", Email: " + user.getEmail() + 
                             ", Role: " + user.getRole() + 
                             ", Created: " + user.getCreatedAt());
        }
    }
}
