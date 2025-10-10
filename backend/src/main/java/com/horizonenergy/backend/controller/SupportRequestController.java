package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.model.SupportRequest;
import com.horizonenergy.backend.dto.SupportRequestDTO;
import com.horizonenergy.backend.service.SupportRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class SupportRequestController {

    @Autowired
    private SupportRequestService supportRequestService;

    // Public endpoints
    @PostMapping("/support-requests")
    public ResponseEntity<?> createSupportRequest(@RequestBody SupportRequestDTO supportRequestDTO) {
        try {
            // Debug: Log the incoming DTO
            System.out.println("Debug: Received DTO - UserId: " + supportRequestDTO.getUserId());
            System.out.println("Debug: Subject: " + supportRequestDTO.getSubject());
            System.out.println("Debug: Description: " + supportRequestDTO.getDescription());
            System.out.println("Debug: Priority: " + supportRequestDTO.getPriority());
            System.out.println("Debug: Category: " + supportRequestDTO.getCategory());
            
            // Create a new SupportRequest object from the DTO
            SupportRequest supportRequest = new SupportRequest();
            supportRequest.setSubject(supportRequestDTO.getSubject());
            supportRequest.setDescription(supportRequestDTO.getDescription());
            supportRequest.setPriority(supportRequestDTO.getPriority());
            supportRequest.setCategory(supportRequestDTO.getCategory());
            
            // Use the new service method that handles user ID
            SupportRequest savedRequest = supportRequestService.createSupportRequestWithUserId(
                supportRequestDTO.getUserId(), 
                supportRequest
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Support request submitted successfully");
            response.put("request", savedRequest);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.out.println("Debug: Exception in controller: " + e.getMessage());
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create support request: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/users/{userId}/support-requests")
    public ResponseEntity<Page<SupportRequest>> getUserSupportRequests(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Page<SupportRequest> requests = supportRequestService.getSupportRequestsByUser(userId, page, size);
            return ResponseEntity.ok(requests);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // All admin endpoints are handled by AdminController to avoid conflicts
} 