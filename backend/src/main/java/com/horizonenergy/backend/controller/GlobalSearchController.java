package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.model.*;
import com.horizonenergy.backend.service.NewsService;
import com.horizonenergy.backend.service.PartnerOfferService;
import com.horizonenergy.backend.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/search")
@CrossOrigin(origins = "*")
public class GlobalSearchController {

	@Autowired
	private ProductService productService;

	@Autowired
	private PartnerOfferService partnerOfferService;

	@Autowired
	private NewsService newsService;

	@Autowired
	private PartnerRepository partnerRepository;

	@GetMapping
	public ResponseEntity<Map<String, Object>> search(@RequestParam String q) {
		try {
			Map<String, Object> result = new HashMap<>();
			List<Product> products = productService.search(q, null, null);
			result.put("products", products.stream().limit(10).toList());
			var offers = partnerOfferService.searchOffers(q, org.springframework.data.domain.PageRequest.of(0, 10));
			result.put("offers", offers.getContent());
			List<NewsArticle> news = newsService.searchArticles(q);
			result.put("news", news.stream().limit(10).toList());
			List<Partner> partners = partnerRepository.searchPartners(q);
			result.put("partners", partners.stream().limit(10).toList());
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			return ResponseEntity.badRequest().build();
		}
	}
}


