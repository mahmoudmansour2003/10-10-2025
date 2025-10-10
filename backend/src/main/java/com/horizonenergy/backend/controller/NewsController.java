package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.model.*;
import com.horizonenergy.backend.service.NewsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/news")
@CrossOrigin(origins = "*")
public class NewsController {

    @Autowired
    private NewsService newsService;

    // ===== PUBLIC ENDPOINTS =====

    @GetMapping("/articles")
    public ResponseEntity<List<NewsArticle>> getAllPublishedArticles() {
        try {
            List<NewsArticle> articles = newsService.getAllPublishedArticles();
            return ResponseEntity.ok(articles);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/articles/featured")
    public ResponseEntity<List<NewsArticle>> getFeaturedArticles() {
        try {
            List<NewsArticle> articles = newsService.getFeaturedArticles();
            return ResponseEntity.ok(articles);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/articles/category/{category}")
    public ResponseEntity<List<NewsArticle>> getArticlesByCategory(@PathVariable String category) {
        try {
            NewsCategory newsCategory = NewsCategory.valueOf(category.toUpperCase());
            List<NewsArticle> articles = newsService.getArticlesByCategory(newsCategory);
            return ResponseEntity.ok(articles);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/articles/slug/{slug}")
    public ResponseEntity<NewsArticle> getArticleBySlug(@PathVariable String slug) {
        try {
            Optional<NewsArticle> article = newsService.getArticleBySlug(slug);
            if (article.isPresent()) {
                // Increment views when article is viewed
                newsService.incrementViews(article.get().getId());
                return ResponseEntity.ok(article.get());
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/articles/{id}")
    public ResponseEntity<NewsArticle> getArticleById(@PathVariable Long id) {
        try {
            Optional<NewsArticle> article = newsService.getArticleById(id);
            if (article.isPresent()) {
                return ResponseEntity.ok(article.get());
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/articles/search")
    public ResponseEntity<List<NewsArticle>> searchArticles(@RequestParam String query) {
        try {
            List<NewsArticle> articles = newsService.searchArticles(query);
            return ResponseEntity.ok(articles);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/articles/tag/{tag}")
    public ResponseEntity<List<NewsArticle>> getArticlesByTag(@PathVariable String tag) {
        try {
            List<NewsArticle> articles = newsService.getArticlesByTag(tag);
            return ResponseEntity.ok(articles);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/articles/most-viewed")
    public ResponseEntity<List<NewsArticle>> getMostViewedArticles() {
        try {
            List<NewsArticle> articles = newsService.getMostViewedArticles();
            return ResponseEntity.ok(articles);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/articles/most-liked")
    public ResponseEntity<List<NewsArticle>> getMostLikedArticles() {
        try {
            List<NewsArticle> articles = newsService.getMostLikedArticles();
            return ResponseEntity.ok(articles);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/articles/{id}/like")
    public ResponseEntity<Map<String, String>> likeArticle(@PathVariable Long id) {
        try {
            newsService.incrementLikes(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Article liked successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to like article: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // ===== COMMENT ENDPOINTS =====

    @GetMapping("/articles/{articleId}/comments")
    public ResponseEntity<List<NewsComment>> getArticleComments(@PathVariable Long articleId) {
        try {
            List<NewsComment> comments = newsService.getApprovedComments(articleId);
            return ResponseEntity.ok(comments);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/articles/{articleId}/comments")
    public ResponseEntity<Map<String, Object>> createComment(
            @PathVariable Long articleId,
            @RequestBody NewsComment comment,
            @RequestParam Long userId) {
        try {
            NewsComment savedComment = newsService.createComment(comment, articleId, userId);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Comment submitted successfully");
            response.put("comment", savedComment);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Failed to create comment: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // ===== ADMIN ENDPOINTS =====

    @GetMapping("/admin/articles")
    public ResponseEntity<List<NewsArticle>> getAllArticles() {
        try {
            List<NewsArticle> articles = newsService.getAllArticles();
            return ResponseEntity.ok(articles);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/admin/articles/deleted")
    public ResponseEntity<List<NewsArticle>> getDeletedArticles() {
        try {
            List<NewsArticle> articles = newsService.getDeletedArticles();
            return ResponseEntity.ok(articles);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/admin/articles/scheduled")
    public ResponseEntity<List<NewsArticle>> getScheduledArticles() {
        try {
            List<NewsArticle> articles = newsService.getScheduledArticles();
            return ResponseEntity.ok(articles);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/admin/articles")
    public ResponseEntity<Map<String, Object>> createArticle(
            @RequestBody NewsArticle article,
            @RequestParam Long authorId) {
        try {
            NewsArticle savedArticle = newsService.createArticle(article, authorId);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Article created successfully");
            response.put("article", savedArticle);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Failed to create article: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/admin/articles/{id}")
    public ResponseEntity<Map<String, Object>> updateArticle(
            @PathVariable Long id,
            @RequestBody NewsArticle articleUpdate) {
        try {
            NewsArticle updatedArticle = newsService.updateArticle(id, articleUpdate);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Article updated successfully");
            response.put("article", updatedArticle);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Failed to update article: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/admin/articles/{id}")
    public ResponseEntity<Map<String, String>> deleteArticle(@PathVariable Long id) {
        try {
            newsService.deleteArticle(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Article deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete article: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/admin/articles/{id}/featured-image")
    public ResponseEntity<Map<String, Object>> uploadFeaturedImage(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(java.util.Map.of("error", "File is empty"));
            }
            String baseDir = "backend/uploads/news";
            java.io.File dir = new java.io.File(baseDir);
            if (!dir.exists()) dir.mkdirs();
            String filename = "news-" + id + "-" + System.currentTimeMillis() + "-" + file.getOriginalFilename();
            java.nio.file.Path target = java.nio.file.Paths.get(baseDir, filename).toAbsolutePath();
            java.nio.file.Files.copy(file.getInputStream(), target);
            String url = "/uploads/news/" + filename;
            NewsArticle updated = newsService.updateFeaturedImage(id, url);
            return ResponseEntity.ok(java.util.Map.of("message", "Image uploaded", "url", url, "article", updated));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/admin/articles/{id}/restore")
    public ResponseEntity<Map<String, String>> restoreArticle(@PathVariable Long id) {
        try {
            newsService.restoreArticle(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Article restored successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to restore article: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/admin/articles/{id}/permanent")
    public ResponseEntity<Map<String, String>> permanentlyDeleteArticle(@PathVariable Long id) {
        try {
            newsService.permanentlyDeleteArticle(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Article permanently deleted");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to permanently delete article: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // ===== COMMENT MODERATION =====

    @GetMapping("/admin/comments/pending")
    public ResponseEntity<List<NewsComment>> getPendingComments() {
        try {
            List<NewsComment> comments = newsService.getPendingComments();
            return ResponseEntity.ok(comments);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/admin/comments/{commentId}/status")
    public ResponseEntity<Map<String, Object>> updateCommentStatus(
            @PathVariable Long commentId,
            @RequestParam String status) {
        try {
            CommentStatus commentStatus = CommentStatus.valueOf(status.toUpperCase());
            NewsComment updatedComment = newsService.updateCommentStatus(commentId, commentStatus);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Comment status updated successfully");
            response.put("comment", updatedComment);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Invalid status: " + status);
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Failed to update comment status: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/admin/comments/{commentId}")
    public ResponseEntity<Map<String, String>> deleteComment(@PathVariable Long commentId) {
        try {
            newsService.deleteComment(commentId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Comment deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete comment: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // ===== STATISTICS =====

    @GetMapping("/admin/stats")
    public ResponseEntity<Map<String, Object>> getNewsStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalArticles", newsService.getArticleCount());
            stats.put("pendingComments", newsService.getPendingCommentsCount());
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
