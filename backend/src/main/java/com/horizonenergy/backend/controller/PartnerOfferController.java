package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.model.*;
import com.horizonenergy.backend.dto.PartnerOfferResponse;
import com.horizonenergy.backend.service.PartnerOfferService;
import com.horizonenergy.backend.util.DTOConverter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/partner-offers")
@CrossOrigin(origins = "*")
public class PartnerOfferController {

    @Autowired
    private PartnerOfferService partnerOfferService;
    
    // Use DTOConverter for consistent conversion

    // Public marketplace endpoints
    @GetMapping("/marketplace")
    public ResponseEntity<Page<PartnerOfferResponse>> getMarketplaceOffers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);
            
            Page<PartnerOffer> offers = partnerOfferService.getApprovedOffers(pageable);
            Page<PartnerOfferResponse> response = offers.map(DTOConverter::convertToPartnerOfferResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/search")
    public ResponseEntity<Page<PartnerOfferResponse>> searchOffers(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.searchOffers(query, pageable);
            Page<PartnerOfferResponse> response = offers.map(DTOConverter::convertToPartnerOfferResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<Page<PartnerOfferResponse>> getOffersByCategory(
            @PathVariable String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        try {
            OfferCategory offerCategory = OfferCategory.valueOf(category.toUpperCase());
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.getOffersByCategory(offerCategory, pageable);
            Page<PartnerOfferResponse> response = offers.map(DTOConverter::convertToPartnerOfferResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<Page<PartnerOfferResponse>> getOffersByType(
            @PathVariable String type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        try {
            OfferType offerType = OfferType.valueOf(type.toUpperCase());
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.getOffersByType(offerType, pageable);
            Page<PartnerOfferResponse> response = offers.map(DTOConverter::convertToPartnerOfferResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/area/{area}")
    public ResponseEntity<Page<PartnerOfferResponse>> getOffersByServiceArea(
            @PathVariable String area,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.getOffersByServiceArea(area, pageable);
            Page<PartnerOfferResponse> response = offers.map(DTOConverter::convertToPartnerOfferResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/price-range")
    public ResponseEntity<Page<PartnerOfferResponse>> getOffersByPriceRange(
            @RequestParam Double minPrice,
            @RequestParam Double maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.getOffersByPriceRange(minPrice, maxPrice, pageable);
            Page<PartnerOfferResponse> response = offers.map(DTOConverter::convertToPartnerOfferResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<PartnerOfferResponse> getOfferById(@PathVariable Long id) {
        try {
            // Increment view count
            partnerOfferService.incrementViewCount(id);
            
            return partnerOfferService.getOfferById(id)
                    .map(DTOConverter::convertToPartnerOfferResponse)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Partner endpoints
    @PostMapping
    public ResponseEntity<?> createOffer(@RequestBody PartnerOffer offer) {
        try {
            PartnerOffer createdOffer = partnerOfferService.createOffer(offer);
            PartnerOfferResponse offerResponse = DTOConverter.convertToPartnerOfferResponse(createdOffer);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Offer created successfully");
            response.put("offer", offerResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateOffer(@PathVariable Long id, @RequestBody PartnerOffer offerDetails) {
        try {
            PartnerOffer updatedOffer = partnerOfferService.updateOffer(id, offerDetails);
            PartnerOfferResponse offerResponse = DTOConverter.convertToPartnerOfferResponse(updatedOffer);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Offer updated successfully");
            response.put("offer", offerResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/partner/{partnerId}")
    public ResponseEntity<Page<PartnerOffer>> getOffersByPartner(
            @PathVariable Long partnerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.getOffersByPartner(partnerId, pageable);
            return ResponseEntity.ok(offers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOffer(@PathVariable Long id) {
        try {
            partnerOfferService.deleteOffer(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Offer deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/{id}/images")
    public ResponseEntity<?> uploadOfferImages(
            @PathVariable Long id,
            @RequestParam("files") MultipartFile[] files) {
        try {
            for (MultipartFile file : files) {
                if (file.isEmpty()) continue;
                String baseDir = "backend/uploads/offers";
                java.io.File dir = new java.io.File(baseDir);
                if (!dir.exists()) dir.mkdirs();
                String filename = "offer-" + id + "-" + System.currentTimeMillis() + "-" + file.getOriginalFilename();
                java.nio.file.Path target = java.nio.file.Paths.get(baseDir, filename).toAbsolutePath();
                java.nio.file.Files.copy(file.getInputStream(), target);
                String url = "/uploads/offers/" + filename;
                partnerOfferService.addImageToOffer(id, url, false);
            }
            return ResponseEntity.ok(java.util.Map.of("message", "Images uploaded"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(java.util.Map.of("error", e.getMessage()));
        }
    }

    // Admin endpoints
    @GetMapping("/admin/all")
    public ResponseEntity<Page<PartnerOffer>> getAllOffers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers;
            
            if (status != null) {
                OfferStatus offerStatus = OfferStatus.valueOf(status.toUpperCase());
                offers = partnerOfferService.getOffersByStatus(offerStatus, pageable);
            } else {
                offers = partnerOfferService.getOffersByStatus(OfferStatus.PENDING, pageable);
            }
            
            return ResponseEntity.ok(offers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/admin/{id}/approve")
    public ResponseEntity<?> approveOffer(@PathVariable Long id, @RequestBody Map<String, Long> request) {
        try {
            Long approvedById = request.get("approvedBy");
            PartnerOffer approvedOffer = partnerOfferService.approveOffer(id, approvedById);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Offer approved successfully");
            response.put("offer", approvedOffer);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to approve offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/admin/{id}/reject")
    public ResponseEntity<?> rejectOffer(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String rejectionReason = request.get("rejectionReason");
            Long reviewedById = Long.parseLong(request.get("reviewedBy"));
            
            PartnerOffer rejectedOffer = partnerOfferService.rejectOffer(id, rejectionReason, reviewedById);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Offer rejected successfully");
            response.put("offer", rejectedOffer);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to reject offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/admin/{id}/suspend")
    public ResponseEntity<?> suspendOffer(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String reason = request.get("reason");
            PartnerOffer suspendedOffer = partnerOfferService.suspendOffer(id, reason);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Offer suspended successfully");
            response.put("offer", suspendedOffer);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to suspend offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Statistics endpoints
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getOfferStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalOffers", partnerOfferService.getTotalOffersCount());
            stats.put("pendingOffers", partnerOfferService.getOffersCountByStatus(OfferStatus.PENDING));
            stats.put("approvedOffers", partnerOfferService.getOffersCountByStatus(OfferStatus.APPROVED));
            stats.put("rejectedOffers", partnerOfferService.getOffersCountByStatus(OfferStatus.REJECTED));
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
