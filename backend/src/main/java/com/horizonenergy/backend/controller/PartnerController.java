package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.model.Partner;
import com.horizonenergy.backend.model.PartnerStatus;
import com.horizonenergy.backend.model.User;
import com.horizonenergy.backend.dto.PartnerResponse;
import com.horizonenergy.backend.service.PartnerService;
import com.horizonenergy.backend.service.UserService;
import com.horizonenergy.backend.util.DTOConverter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/partners")
@CrossOrigin(origins = "*")
public class PartnerController {

    @Autowired
    private PartnerService partnerService;

    @Autowired
    private UserService userService;

    @Autowired
    private com.horizonenergy.backend.model.PartnerDocumentRepository partnerDocumentRepository;

    // Submit partner application
    @PostMapping("/apply")
    public ResponseEntity<?> submitPartnerApplication(@RequestBody Partner partner) {
        try {
            // Validate user exists
            User user = userService.findById(partner.getUser().getId()).orElse(null);
            if (user == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "User not found");
                return ResponseEntity.badRequest().body(error);
            }

            // Check if user already has a partner application
            Partner existingPartner = partnerService.getPartnerByUserId(user.getId());
            if (existingPartner != null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Partner application already exists for this user");
                return ResponseEntity.badRequest().body(error);
            }

            partner.setUser(user);
            Partner savedPartner = partnerService.createPartner(partner);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Partner application submitted successfully");
            response.put("partner", savedPartner);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to submit partner application: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Get partner application by user ID
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getPartnerByUserId(@PathVariable Long userId) {
        try {
            Partner partner = partnerService.getPartnerByUserId(userId);
            if (partner == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Partner application not found");
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(partner);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to get partner application: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Update partner application
    @PutMapping("/{id}")
    public ResponseEntity<?> updatePartnerApplication(@PathVariable Long id, @RequestBody Partner partnerDetails) {
        try {
            Partner updatedPartner = partnerService.updatePartner(id, partnerDetails);
            return ResponseEntity.ok(updatedPartner);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update partner application: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Check if user is an approved partner
    @GetMapping("/check-status/{userId}")
    public ResponseEntity<?> checkPartnerStatus(@PathVariable Long userId) {
        try {
            boolean isPartner = partnerService.isUserPartner(userId);
            Partner partner = partnerService.getApprovedPartnerByUserId(userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("isPartner", isPartner);
            response.put("partner", partner);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to check partner status: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Admin endpoints
    @GetMapping("/admin/all")
    public ResponseEntity<List<PartnerResponse>> getAllPartners() {
        try {
            List<Partner> partners = partnerService.getAllPartners();
            List<PartnerResponse> response = partners.stream()
                    .map(DTOConverter::convertToPartnerResponse)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/admin/status/{status}")
    public ResponseEntity<List<PartnerResponse>> getPartnersByStatus(@PathVariable String status) {
        try {
            PartnerStatus partnerStatus = PartnerStatus.valueOf(status.toUpperCase());
            List<Partner> partners = partnerService.getPartnersByStatus(partnerStatus);
            List<PartnerResponse> response = partners.stream()
                    .map(DTOConverter::convertToPartnerResponse)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/admin/{id}")
    public ResponseEntity<PartnerResponse> getPartnerById(@PathVariable Long id) {
        try {
            Partner partner = partnerService.getPartnerById(id);
            PartnerResponse response = DTOConverter.convertToPartnerResponse(partner);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/admin/{id}/status")
    public ResponseEntity<?> updatePartnerStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String statusStr = request.get("status");
            String adminNotes = request.get("adminNotes");
            Long reviewedById = Long.parseLong(request.get("reviewedBy"));

            if (statusStr == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Status is required");
                return ResponseEntity.badRequest().body(error);
            }

            PartnerStatus status = PartnerStatus.valueOf(statusStr.toUpperCase());
            User reviewedBy = userService.findById(reviewedById).orElse(null);

            Partner updatedPartner = partnerService.updatePartnerStatus(id, status, adminNotes, reviewedBy);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Partner status updated successfully");
            response.put("partner", updatedPartner);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update partner status: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/admin/{id}")
    public ResponseEntity<?> deletePartner(@PathVariable Long id) {
        try {
            partnerService.deletePartner(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Partner application deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete partner application: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/{id}/documents")
    public ResponseEntity<?> uploadPartnerDocuments(
            @PathVariable Long id,
            @RequestParam("files") MultipartFile[] files) {
        try {
            Partner partner = partnerService.getPartnerById(id);
            String baseDir = "backend/uploads/partners/" + id + "/docs";
            java.io.File dir = new java.io.File(baseDir);
            if (!dir.exists()) dir.mkdirs();
            java.util.List<String> urls = new java.util.ArrayList<>();
            for (MultipartFile file : files) {
                if (file.isEmpty()) continue;
                String filename = System.currentTimeMillis() + "-" + file.getOriginalFilename();
                java.nio.file.Path target = java.nio.file.Paths.get(baseDir, filename).toAbsolutePath();
                java.nio.file.Files.copy(file.getInputStream(), target);
                String url = "/uploads/partners/" + id + "/docs/" + filename;

                com.horizonenergy.backend.model.PartnerDocument doc = new com.horizonenergy.backend.model.PartnerDocument();
                doc.setPartner(partner);
                doc.setFileName(filename);
                doc.setFileUrl(url);
                doc.setContentType(file.getContentType());
                partnerDocumentRepository.save(doc);

                urls.add(url);
            }
            return ResponseEntity.ok(java.util.Map.of("uploaded", urls.size(), "urls", urls));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(java.util.Map.of("error", e.getMessage()));
        }
    }
} 