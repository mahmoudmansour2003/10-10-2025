package com.horizonenergy.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/mock")
@CrossOrigin(origins = "*")
public class MockDataController {

    @GetMapping("/partner-offers/marketplace")
    public ResponseEntity<Map<String, Object>> getMockMarketplaceOffers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        
        // Create mock offers
        List<Map<String, Object>> offers = new ArrayList<>();
        
        // Mock offer 1
        Map<String, Object> offer1 = new HashMap<>();
        offer1.put("id", 1L);
        offer1.put("title", "EV Charging Station Installation");
        offer1.put("description", "Professional installation of Level 2 EV charging stations for residential and commercial properties.");
        offer1.put("shortDescription", "Professional EV charging station installation services");
        offer1.put("offerType", "SERVICE");
        offer1.put("category", "INSTALLATION");
        offer1.put("price", 1500.00);
        offer1.put("priceType", "FIXED");
        offer1.put("serviceArea", "[\"New York\", \"New Jersey\", \"Connecticut\"]");
        offer1.put("deliveryTime", "2-3 weeks");
        offer1.put("warrantyPeriod", 24);
        offer1.put("isActive", true);
        offer1.put("status", "APPROVED");
        offer1.put("viewCount", 45L);
        offer1.put("inquiryCount", 12L);
        offer1.put("createdAt", LocalDateTime.now().minusDays(5));
        
        Map<String, Object> partner1 = new HashMap<>();
        partner1.put("id", 1L);
        partner1.put("companyName", "GreenTech Solutions");
        partner1.put("rating", 4.8);
        offer1.put("partner", partner1);
        
        offers.add(offer1);
        
        // Mock offer 2
        Map<String, Object> offer2 = new HashMap<>();
        offer2.put("id", 2L);
        offer2.put("title", "Commercial EV Charging Infrastructure");
        offer2.put("description", "Complete commercial EV charging infrastructure design and installation for businesses.");
        offer2.put("shortDescription", "Complete commercial EV charging infrastructure");
        offer2.put("offerType", "PACKAGE");
        offer2.put("category", "CHARGING_STATIONS");
        offer2.put("price", 25000.00);
        offer2.put("priceType", "QUOTE_ONLY");
        offer2.put("serviceArea", "[\"California\", \"Nevada\", \"Arizona\"]");
        offer2.put("deliveryTime", "4-6 weeks");
        offer2.put("warrantyPeriod", 36);
        offer2.put("isActive", true);
        offer2.put("status", "APPROVED");
        offer2.put("viewCount", 78L);
        offer2.put("inquiryCount", 23L);
        offer2.put("createdAt", LocalDateTime.now().minusDays(3));
        
        Map<String, Object> partner2 = new HashMap<>();
        partner2.put("id", 2L);
        partner2.put("companyName", "EcoCharge Pro");
        partner2.put("rating", 4.9);
        offer2.put("partner", partner2);
        
        offers.add(offer2);
        
        // Mock offer 3
        Map<String, Object> offer3 = new HashMap<>();
        offer3.put("id", 3L);
        offer3.put("title", "EV Charging Station Maintenance");
        offer3.put("description", "Regular maintenance and repair services for existing EV charging stations.");
        offer3.put("shortDescription", "Maintenance and repair for EV charging stations");
        offer3.put("offerType", "SERVICE");
        offer3.put("category", "MAINTENANCE");
        offer3.put("price", 150.00);
        offer3.put("priceType", "HOURLY");
        offer3.put("serviceArea", "[\"Texas\", \"Oklahoma\", \"Louisiana\"]");
        offer3.put("deliveryTime", "1-2 days");
        offer3.put("warrantyPeriod", 12);
        offer3.put("isActive", true);
        offer3.put("status", "APPROVED");
        offer3.put("viewCount", 32L);
        offer3.put("inquiryCount", 8L);
        offer3.put("createdAt", LocalDateTime.now().minusDays(1));
        
        Map<String, Object> partner3 = new HashMap<>();
        partner3.put("id", 3L);
        partner3.put("companyName", "ChargeCare Services");
        partner3.put("rating", 4.6);
        offer3.put("partner", partner3);
        
        offers.add(offer3);
        
        // Create pagination response
        Map<String, Object> response = new HashMap<>();
        response.put("content", offers);
        response.put("totalElements", 3L);
        response.put("totalPages", 1);
        response.put("size", size);
        response.put("number", page);
        response.put("first", true);
        response.put("last", true);
        response.put("numberOfElements", 3);
        response.put("empty", false);
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/partner-offers/partner/{partnerId}")
    public ResponseEntity<Map<String, Object>> getMockPartnerOffers(@PathVariable Long partnerId) {
        // Return empty array for now
        Map<String, Object> response = new HashMap<>();
        response.put("content", new ArrayList<>());
        response.put("totalElements", 0L);
        response.put("totalPages", 0);
        response.put("size", 10);
        response.put("number", 0);
        response.put("first", true);
        response.put("last", true);
        response.put("numberOfElements", 0);
        response.put("empty", true);
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/client-inquiries/partner/{partnerId}")
    public ResponseEntity<Map<String, Object>> getMockClientInquiries(@PathVariable Long partnerId) {
        // Return empty array for now
        Map<String, Object> response = new HashMap<>();
        response.put("content", new ArrayList<>());
        response.put("totalElements", 0L);
        response.put("totalPages", 0);
        response.put("size", 10);
        response.put("number", 0);
        response.put("first", true);
        response.put("last", true);
        response.put("numberOfElements", 0);
        response.put("empty", true);
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/partner-orders/partner/{partnerId}")
    public ResponseEntity<Map<String, Object>> getMockPartnerOrders(@PathVariable Long partnerId) {
        // Return empty array for now
        Map<String, Object> response = new HashMap<>();
        response.put("content", new ArrayList<>());
        response.put("totalElements", 0L);
        response.put("totalPages", 0);
        response.put("size", 10);
        response.put("number", 0);
        response.put("first", true);
        response.put("last", true);
        response.put("numberOfElements", 0);
        response.put("empty", true);
        
        return ResponseEntity.ok(response);
    }
}
