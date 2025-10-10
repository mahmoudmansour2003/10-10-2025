package com.horizonenergy.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class DatabaseInitController {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @PostMapping("/init-notifications")
    public ResponseEntity<?> initializeNotificationsTable() {
        try {
            // Read the SQL script
            ClassPathResource resource = new ClassPathResource("sql/create_notifications_table.sql");
            String sql = new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            
            // Execute the SQL script
            String[] statements = sql.split(";");
            for (String statement : statements) {
                if (statement.trim().length() > 0) {
                    jdbcTemplate.execute(statement.trim());
                }
            }
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Notifications table created successfully");
            return ResponseEntity.ok(response);
        } catch (IOException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to read SQL script: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create notifications table: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @PostMapping("/seed-notifications")
    public ResponseEntity<?> seedSampleNotifications() {
        try {
            // Read the SQL script
            ClassPathResource resource = new ClassPathResource("sql/insert_sample_notifications.sql");
            String sql = new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            
            // Execute the SQL script
            String[] statements = sql.split(";");
            for (String statement : statements) {
                if (statement.trim().length() > 0) {
                    jdbcTemplate.execute(statement.trim());
                }
            }
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Sample notifications created successfully");
            return ResponseEntity.ok(response);
        } catch (IOException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to read SQL script: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to seed notifications: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }
}
