package com.horizonenergy.backend.model;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NewsCommentRepository extends JpaRepository<NewsComment, Long> {
    
    // Find comments by article
    List<NewsComment> findByArticleIdOrderByCreatedAtDesc(Long articleId);
    
    // Find comments by status
    List<NewsComment> findByStatusOrderByCreatedAtDesc(CommentStatus status);
    
    // Find comments by user
    List<NewsComment> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    // Find approved comments for an article
    List<NewsComment> findByArticleIdAndStatusOrderByCreatedAtDesc(Long articleId, CommentStatus status);
    
    // Count comments by article
    long countByArticleId(Long articleId);
    
    // Count comments by status
    long countByStatus(CommentStatus status);
}
