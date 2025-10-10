package com.horizonenergy.backend.service;

import com.horizonenergy.backend.model.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class NewsService {

    @Autowired
    private NewsArticleRepository newsArticleRepository;

    @Autowired
    private NewsCommentRepository newsCommentRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private ActivityLogService activityLogService;

    // ===== ARTICLE MANAGEMENT =====

    public List<NewsArticle> getAllPublishedArticles() {
        return newsArticleRepository.findByStatusAndIsDeletedFalseOrderByPublishedAtDesc(NewsStatus.PUBLISHED);
    }

    public List<NewsArticle> getArticlesByCategory(NewsCategory category) {
        return newsArticleRepository.findByCategoryAndStatusAndIsDeletedFalseOrderByPublishedAtDesc(
            category, NewsStatus.PUBLISHED);
    }

    public List<NewsArticle> getFeaturedArticles() {
        return newsArticleRepository.findByIsFeaturedTrueAndStatusAndIsDeletedFalseOrderByPublishedAtDesc(
            NewsStatus.PUBLISHED);
    }

    public Optional<NewsArticle> getArticleBySlug(String slug) {
        return newsArticleRepository.findBySlugAndIsDeletedFalse(slug);
    }

    public Optional<NewsArticle> getArticleById(Long id) {
        return newsArticleRepository.findById(id);
    }

    public List<NewsArticle> searchArticles(String query) {
        return newsArticleRepository.findByTitleContainingIgnoreCaseAndIsDeletedFalse(query);
    }

    public List<NewsArticle> getArticlesByTag(String tag) {
        return newsArticleRepository.findByTagsContaining(tag);
    }

    public List<NewsArticle> getMostViewedArticles() {
        return newsArticleRepository.findByStatusAndIsDeletedFalseOrderByViewsDesc(NewsStatus.PUBLISHED);
    }

    public List<NewsArticle> getMostLikedArticles() {
        return newsArticleRepository.findByStatusAndIsDeletedFalseOrderByLikesDesc(NewsStatus.PUBLISHED);
    }

    // ===== ADMIN FUNCTIONS =====

    public List<NewsArticle> getAllArticles() {
        return newsArticleRepository.findAll();
    }

    public List<NewsArticle> getArticlesByAuthor(Long authorId) {
        return newsArticleRepository.findByAuthorIdAndIsDeletedFalseOrderByCreatedAtDesc(authorId);
    }

    public List<NewsArticle> getDeletedArticles() {
        return newsArticleRepository.findByIsDeletedTrueOrderByDeletedAtDesc();
    }

    public List<NewsArticle> getScheduledArticles() {
        return newsArticleRepository.findByStatusAndPublishedAtAfterAndIsDeletedFalseOrderByPublishedAtAsc(
            NewsStatus.SCHEDULED, LocalDateTime.now());
    }

    public NewsArticle createArticle(NewsArticle article, Long authorId) {
        // Set author
        User author = userService.findById(authorId)
            .orElseThrow(() -> new RuntimeException("Author not found"));
        article.setAuthor(author);

        // Generate slug if not provided
        if (article.getSlug() == null || article.getSlug().isEmpty()) {
            article.setSlug(generateSlug(article.getTitle()));
        }

        // Set timestamps
        article.setCreatedAt(LocalDateTime.now());
        article.setUpdatedAt(LocalDateTime.now());

        // Set published date if status is PUBLISHED
        if (article.getStatus() == NewsStatus.PUBLISHED && article.getPublishedAt() == null) {
            article.setPublishedAt(LocalDateTime.now());
        }

        NewsArticle saved = newsArticleRepository.save(article);
        try {
            activityLogService.log(
                "NEWS_CREATED",
                "NEWS",
                saved.getId(),
                "{\"title\":\"" + saved.getTitle().replace("\"", "'") + "\"}",
                author
            );
        } catch (Exception ignored) { }
        return saved;
    }

    public NewsArticle updateArticle(Long id, NewsArticle articleUpdate) {
        NewsArticle existingArticle = newsArticleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Article not found"));

        // Update fields
        if (articleUpdate.getTitle() != null) {
            existingArticle.setTitle(articleUpdate.getTitle());
            // Update slug if title changed
            existingArticle.setSlug(generateSlug(articleUpdate.getTitle()));
        }
        if (articleUpdate.getSummary() != null) {
            existingArticle.setSummary(articleUpdate.getSummary());
        }
        if (articleUpdate.getContent() != null) {
            existingArticle.setContent(articleUpdate.getContent());
        }
        if (articleUpdate.getCategory() != null) {
            existingArticle.setCategory(articleUpdate.getCategory());
        }
        if (articleUpdate.getTags() != null) {
            existingArticle.setTags(articleUpdate.getTags());
        }
        if (articleUpdate.getFeaturedImage() != null) {
            existingArticle.setFeaturedImage(articleUpdate.getFeaturedImage());
        }
        if (articleUpdate.getStatus() != null) {
            existingArticle.setStatus(articleUpdate.getStatus());
            // Set published date if status changed to PUBLISHED
            if (articleUpdate.getStatus() == NewsStatus.PUBLISHED && existingArticle.getPublishedAt() == null) {
                existingArticle.setPublishedAt(LocalDateTime.now());
            }
        }
        if (articleUpdate.isFeatured() != existingArticle.isFeatured()) {
            existingArticle.setFeatured(articleUpdate.isFeatured());
        }
        if (articleUpdate.getPublishedAt() != null) {
            existingArticle.setPublishedAt(articleUpdate.getPublishedAt());
        }

        existingArticle.setUpdatedAt(LocalDateTime.now());
        NewsArticle saved = newsArticleRepository.save(existingArticle);
        try {
            activityLogService.log(
                "NEWS_UPDATED",
                "NEWS",
                saved.getId(),
                "{\"title\":\"" + saved.getTitle().replace("\"", "'") + "\"}",
                existingArticle.getAuthor()
            );
        } catch (Exception ignored) { }
        return saved;
    }

    public void deleteArticle(Long id) {
        NewsArticle article = newsArticleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Article not found"));
        
        article.setDeleted(true);
        article.setDeletedAt(LocalDateTime.now());
        newsArticleRepository.save(article);
        try { activityLogService.log("NEWS_DELETED", "NEWS", article.getId(), null, null); } catch (Exception ignored) { }
    }

    public void restoreArticle(Long id) {
        NewsArticle article = newsArticleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Article not found"));
        
        article.setDeleted(false);
        article.setDeletedAt(null);
        newsArticleRepository.save(article);
        try { activityLogService.log("NEWS_RESTORED", "NEWS", article.getId(), null, null); } catch (Exception ignored) { }
    }

    public void permanentlyDeleteArticle(Long id) {
        newsArticleRepository.deleteById(id);
        try { activityLogService.log("NEWS_PERMANENTLY_DELETED", "NEWS", id, null, null); } catch (Exception ignored) { }
    }

    public NewsArticle updateFeaturedImage(Long id, String imageUrl) {
        NewsArticle article = newsArticleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Article not found"));
        article.setFeaturedImage(imageUrl);
        article.setUpdatedAt(LocalDateTime.now());
        NewsArticle saved = newsArticleRepository.save(article);
        try { activityLogService.log("NEWS_FEATURED_IMAGE_UPDATED", "NEWS", saved.getId(), imageUrl, article.getAuthor()); } catch (Exception ignored) { }
        return saved;
    }

    public void incrementViews(Long id) {
        NewsArticle article = newsArticleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Article not found"));
        article.setViews(article.getViews() + 1);
        newsArticleRepository.save(article);
    }

    public void incrementLikes(Long id) {
        NewsArticle article = newsArticleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Article not found"));
        article.setLikes(article.getLikes() + 1);
        newsArticleRepository.save(article);
    }

    // ===== COMMENT MANAGEMENT =====

    public List<NewsComment> getArticleComments(Long articleId) {
        return newsCommentRepository.findByArticleIdOrderByCreatedAtDesc(articleId);
    }

    public List<NewsComment> getApprovedComments(Long articleId) {
        return newsCommentRepository.findByArticleIdAndStatusOrderByCreatedAtDesc(articleId, CommentStatus.APPROVED);
    }

    public List<NewsComment> getPendingComments() {
        return newsCommentRepository.findByStatusOrderByCreatedAtDesc(CommentStatus.PENDING);
    }

    public NewsComment createComment(NewsComment comment, Long articleId, Long userId) {
        // Set article
        NewsArticle article = newsArticleRepository.findById(articleId)
            .orElseThrow(() -> new RuntimeException("Article not found"));
        comment.setArticle(article);

        // Set user
        User user = userService.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        comment.setUser(user);

        // Set timestamps
        comment.setCreatedAt(LocalDateTime.now());
        comment.setUpdatedAt(LocalDateTime.now());

        return newsCommentRepository.save(comment);
    }

    public NewsComment updateCommentStatus(Long commentId, CommentStatus status) {
        NewsComment comment = newsCommentRepository.findById(commentId)
            .orElseThrow(() -> new RuntimeException("Comment not found"));
        
        comment.setStatus(status);
        comment.setUpdatedAt(LocalDateTime.now());
        return newsCommentRepository.save(comment);
    }

    public void deleteComment(Long commentId) {
        newsCommentRepository.deleteById(commentId);
    }

    // ===== UTILITY METHODS =====

    private String generateSlug(String title) {
        String baseSlug = title.toLowerCase()
            .replaceAll("[^a-z0-9\\s-]", "")
            .replaceAll("\\s+", "-")
            .replaceAll("-+", "-")
            .trim();
        
        // Ensure uniqueness
        String slug = baseSlug;
        int counter = 1;
        while (newsArticleRepository.findBySlugAndIsDeletedFalse(slug).isPresent()) {
            slug = baseSlug + "-" + counter;
            counter++;
        }
        
        return slug;
    }

    public long getArticleCount() {
        return newsArticleRepository.countByStatusAndIsDeletedFalse(NewsStatus.PUBLISHED);
    }

    public long getPendingCommentsCount() {
        return newsCommentRepository.countByStatus(CommentStatus.PENDING);
    }
}
