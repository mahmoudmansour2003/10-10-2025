package com.horizonenergy.backend.model;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface NewsArticleRepository extends JpaRepository<NewsArticle, Long> {
    
    // Find published articles
    List<NewsArticle> findByStatusAndIsDeletedFalseOrderByPublishedAtDesc(NewsStatus status);
    
    // Find articles by category
    List<NewsArticle> findByCategoryAndStatusAndIsDeletedFalseOrderByPublishedAtDesc(
        NewsCategory category, NewsStatus status);
    
    // Find featured articles
    List<NewsArticle> findByIsFeaturedTrueAndStatusAndIsDeletedFalseOrderByPublishedAtDesc(NewsStatus status);
    
    // Find articles by author
    List<NewsArticle> findByAuthorIdAndIsDeletedFalseOrderByCreatedAtDesc(Long authorId);
    
    // Find articles by slug
    Optional<NewsArticle> findBySlugAndIsDeletedFalse(String slug);
    
    // Find articles by title (for search)
    List<NewsArticle> findByTitleContainingIgnoreCaseAndIsDeletedFalse(String title);
    
    // Find articles by tags
    @Query("SELECT n FROM NewsArticle n WHERE n.tags LIKE %:tag% AND n.isDeleted = false")
    List<NewsArticle> findByTagsContaining(@Param("tag") String tag);
    
    // Find articles by date range
    List<NewsArticle> findByPublishedAtBetweenAndStatusAndIsDeletedFalseOrderByPublishedAtDesc(
        LocalDateTime startDate, LocalDateTime endDate, NewsStatus status);
    
    // Find deleted articles (for recovery)
    List<NewsArticle> findByIsDeletedTrueOrderByDeletedAtDesc();
    
    // Count articles by status
    long countByStatusAndIsDeletedFalse(NewsStatus status);
    
    // Find most viewed articles
    List<NewsArticle> findByStatusAndIsDeletedFalseOrderByViewsDesc(NewsStatus status);
    
    // Find most liked articles
    List<NewsArticle> findByStatusAndIsDeletedFalseOrderByLikesDesc(NewsStatus status);
    
    // Find scheduled articles
    List<NewsArticle> findByStatusAndPublishedAtAfterAndIsDeletedFalseOrderByPublishedAtAsc(
        NewsStatus status, LocalDateTime now);
}
