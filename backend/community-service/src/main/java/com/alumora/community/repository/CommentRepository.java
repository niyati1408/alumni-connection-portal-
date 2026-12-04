package com.alumora.community.repository;

import com.alumora.community.entity.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    Page<Comment> findByPostIdAndDeletedFalseOrderByCreatedAtAsc(Long postId, Pageable pageable);
    long countByPostIdAndDeletedFalse(Long postId);

    @Query("select c.postId as postId, count(c) as total from Comment c where c.deleted = false and c.postId in :postIds group by c.postId")
    List<LikeRepository.PostCount> countByPostIdIn(@Param("postIds") List<Long> postIds);
}
