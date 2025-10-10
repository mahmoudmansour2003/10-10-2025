package com.horizonenergy.backend.service;

import com.horizonenergy.backend.model.Product;
import com.horizonenergy.backend.model.ProductRepository;
import com.horizonenergy.backend.model.ProductStatus;
import com.horizonenergy.backend.model.ProductType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class ProductService {
    
    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ActivityLogService activityLogService;

    public List<Product> getAllActiveProducts() {
        return productRepository.findByActiveTrueAndDeletedFalse();
    }

    public List<Product> getApprovedProducts() {
        return productRepository.findByStatusAndDeletedFalse(ProductStatus.APPROVED);
    }

    public List<Product> getAllProducts() {
        return productRepository.findByDeletedFalse();
    }

    public List<Product> getDeletedProducts() {
        return productRepository.findByDeletedTrue();
    }

    public List<Product> getProductsByType(ProductType productType) {
        return productRepository.findByProductType(productType);
    }

    public List<Product> getProductsByTag(String tag) {
        return productRepository.findByTag(tag);
    }

    public List<Product> getAvailableForPurchase() {
        return productRepository.findByAvailableForPurchaseTrue();
    }

    public List<Product> getAvailableForReservation() {
        return productRepository.findByAvailableForReservationTrue();
    }

    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    public Product createProduct(Product product) {
        return productRepository.save(product);
    }

    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product product) {
        if (productRepository.existsById(id)) {
            product.setId(id);
            return productRepository.save(product);
        }
        throw new RuntimeException("Product not found with id: " + id);
    }

    public void deleteProduct(Long id) {
        Optional<Product> productOpt = productRepository.findById(id);
        if (productOpt.isPresent()) {
            Product product = productOpt.get();
            product.setDeleted(true);
            product.setActive(false);
            productRepository.save(product);
            
            try {
                activityLogService.log(
                    "PRODUCT_DELETED",
                    "PRODUCT",
                    product.getId(),
                    "{\"name\":\"" + product.getName() + "\"}",
                    null
                );
            } catch (Exception ignored) { }
        } else {
            throw new RuntimeException("Product not found with id: " + id);
        }
    }

    public Product restoreProduct(Long id) {
        Optional<Product> productOpt = productRepository.findById(id);
        if (productOpt.isPresent()) {
            Product product = productOpt.get();
            product.setDeleted(false);
            product.setActive(true);
            Product saved = productRepository.save(product);
            
            try {
                activityLogService.log(
                    "PRODUCT_RESTORED",
                    "PRODUCT",
                    product.getId(),
                    "{\"name\":\"" + product.getName() + "\"}",
                    null
                );
            } catch (Exception ignored) { }
            
            return saved;
        } else {
            throw new RuntimeException("Product not found with id: " + id);
        }
    }

    public void permanentlyDeleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    public Product updateStock(Long id, Integer stockQuantity) {
        Optional<Product> productOpt = productRepository.findById(id);
        if (productOpt.isPresent()) {
            Product product = productOpt.get();
            product.setStockQuantity(stockQuantity);
            return productRepository.save(product);
        }
        throw new RuntimeException("Product not found with id: " + id);
    }

    public boolean isProductAvailableForPurchase(Long productId) {
        Optional<Product> product = productRepository.findById(productId);
        return product.isPresent() && 
               product.get().isActive() && 
               product.get().isAvailableForPurchase() &&
               !product.get().isDeleted();
    }

    public boolean isProductAvailableForReservation(Long productId) {
        Optional<Product> product = productRepository.findById(productId);
        return product.isPresent() && 
               product.get().isActive() && 
               product.get().isAvailableForReservation() &&
               !product.get().isDeleted();
    }

    // Admin dashboard methods
    public long getTotalProductCount() {
        return productRepository.countByDeletedFalse();
    }

    public long getDeletedProductCount() {
        return productRepository.countByDeletedTrue();
    }

    public long getLowStockProductCount() {
        return productRepository.countByStockQuantityLessThan(10);
    }

    public List<String> getTopSellingProducts() {
        // This would need to be implemented based on order data
        // For now, return a simple list
        return List.of("SmartPlug", "FastPlug", "Mobile Charger");
    }

    public List<Product> search(String query, BigDecimal minPrice, BigDecimal maxPrice) {
        String q = (query == null || query.trim().isEmpty()) ? null : query.trim();
        return productRepository.searchActiveProducts(q, minPrice, maxPrice);
    }

    public Product updateStatus(Long id, ProductStatus status) {
        Optional<Product> productOpt = productRepository.findById(id);
        if (productOpt.isEmpty()) throw new RuntimeException("Product not found with id: " + id);
        Product p = productOpt.get();
        p.setStatus(status);
        Product saved = productRepository.save(p);
        try {
            activityLogService.log(
                "PRODUCT_STATUS_UPDATED",
                "PRODUCT",
                saved.getId(),
                "{\"status\":\"" + status + "\"}",
                null
            );
        } catch (Exception ignored) { }
        return saved;
    }
}