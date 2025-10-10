package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.util.DatabaseCleanupUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/cleanup")
@CrossOrigin(origins = "*")
public class DatabaseCleanupController {

    @Autowired
    private DatabaseCleanupUtil databaseCleanupUtil;

    @PostMapping("/duplicate-admins")
    public ResponseEntity<?> cleanupDuplicateAdmins() {
        try {
            databaseCleanupUtil.cleanupDuplicateAdmins();
            Map<String, String> response = new HashMap<>();
            response.put("message", "Duplicate admin cleanup completed successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Cleanup failed: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/list-users")
    public ResponseEntity<?> listAllUsers() {
        try {
            databaseCleanupUtil.listAllUsers();
            Map<String, String> response = new HashMap<>();
            response.put("message", "User list printed to console");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to list users: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
