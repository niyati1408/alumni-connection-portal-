package com.alumora.community.repository;

import com.alumora.community.entity.SavedPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SavedPostRepository extends JpaRepository<SavedPost, Long> {
    Optional<SavedPost> findByPostIdAndUserId(Long postId, Long userId);
    Page<SavedPost> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    void deleteByPostIdAndUserId(Long postId, Long userId);

    @Query("select s.postId from SavedPost s where s.userId = :userId and s.postId in :postIds")
    List<Long> findSavedPostIds(@Param("userId") Long userId, @Param("postIds") List<Long> postIds);
}
