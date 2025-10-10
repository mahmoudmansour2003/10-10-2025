package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.model.*;
import com.horizonenergy.backend.service.ClientInquiryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/client-inquiries")
@CrossOrigin(origins = "*")
public class ClientInquiryController {

    @Autowired
    private ClientInquiryService clientInquiryService;

    // Create a new inquiry
    @PostMapping
    public ResponseEntity<?> createInquiry(@RequestBody ClientInquiry inquiry) {
        try {
            ClientInquiry createdInquiry = clientInquiryService.createInquiry(inquiry);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Inquiry created successfully");
            response.put("inquiry", createdInquiry);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create inquiry: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Get inquiries by partner
    @GetMapping("/partner/{partnerId}")
    public ResponseEntity<Page<ClientInquiry>> getInquiriesByPartner(
            @PathVariable Long partnerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<ClientInquiry> inquiries = clientInquiryService.getInquiriesByPartner(partnerId, pageable);
            return ResponseEntity.ok(inquiries);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Get inquiries by client
    @GetMapping("/client/{clientId}")
    public ResponseEntity<Page<ClientInquiry>> getInquiriesByClient(
            @PathVariable Long clientId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<ClientInquiry> inquiries = clientInquiryService.getInquiriesByClient(clientId, pageable);
            return ResponseEntity.ok(inquiries);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Respond to inquiry
    @PutMapping("/{id}/respond")
    public ResponseEntity<?> respondToInquiry(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String response = request.get("response");
            ClientInquiry inquiry = clientInquiryService.respondToInquiry(id, response);
            
            Map<String, Object> result = new HashMap<>();
            result.put("message", "Response sent successfully");
            result.put("inquiry", inquiry);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to respond to inquiry: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Update inquiry status
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateInquiryStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            InquiryStatus inquiryStatus = InquiryStatus.valueOf(status.toUpperCase());
            ClientInquiry inquiry = clientInquiryService.updateInquiryStatus(id, inquiryStatus);
            
            Map<String, Object> result = new HashMap<>();
            result.put("message", "Status updated successfully");
            result.put("inquiry", inquiry);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update inquiry status: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Get inquiry by ID
    @GetMapping("/{id}")
    public ResponseEntity<ClientInquiry> getInquiryById(@PathVariable Long id) {
        try {
            return clientInquiryService.getInquiryById(id)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Get new inquiries for partner
    @GetMapping("/partner/{partnerId}/new")
    public ResponseEntity<List<ClientInquiry>> getNewInquiriesForPartner(@PathVariable Long partnerId) {
        try {
            List<ClientInquiry> inquiries = clientInquiryService.getNewInquiriesForPartner(partnerId);
            return ResponseEntity.ok(inquiries);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Get urgent inquiries
    @GetMapping("/urgent")
    public ResponseEntity<List<ClientInquiry>> getUrgentInquiries() {
        try {
            List<ClientInquiry> inquiries = clientInquiryService.getUrgentInquiries();
            return ResponseEntity.ok(inquiries);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Convert inquiry to order
    @PostMapping("/{id}/convert-to-order")
    public ResponseEntity<?> convertInquiryToOrder(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        try {
            BigDecimal amount = new BigDecimal(request.get("amount").toString());
            String projectAddress = request.get("projectAddress").toString();
            String projectDetails = request.get("projectDetails").toString();
            
            PartnerOrder order = clientInquiryService.convertInquiryToOrder(id, amount, projectAddress, projectDetails);
            
            Map<String, Object> result = new HashMap<>();
            result.put("message", "Inquiry converted to order successfully");
            result.put("order", order);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to convert inquiry to order: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Delete inquiry
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteInquiry(@PathVariable Long id) {
        try {
            clientInquiryService.deleteInquiry(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Inquiry deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete inquiry: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
