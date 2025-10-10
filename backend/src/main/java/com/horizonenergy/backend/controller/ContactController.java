package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.model.ContactMessage;
import com.horizonenergy.backend.service.ContactMessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ContactController {

    @Autowired
    private ContactMessageService contactMessageService;

    @PostMapping("/contact")
    public ResponseEntity<?> createContact(@RequestBody ContactMessage message) {
        try {
            if (message.getFullName() == null || message.getFullName().trim().isEmpty() ||
                message.getEmail() == null || message.getEmail().trim().isEmpty() ||
                message.getMessage() == null || message.getMessage().trim().isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Full name, email, and message are required");
                return ResponseEntity.badRequest().body(error);
            }
            ContactMessage saved = contactMessageService.create(message);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to submit contact message: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // List endpoint for moderators is defined in ModeratorController to avoid mapping conflicts
}


