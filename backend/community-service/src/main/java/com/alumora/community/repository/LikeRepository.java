package com.alumora.community.repository;

import com.alumora.community.entity.Like;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LikeRepository extends JpaRepository<Like, Long> {
    Optional<Like> findByPostIdAndUserId(Long postId, Long userId);
    long countByPostId(Long postId);
    void deleteByPostIdAndUserId(Long postId, Long userId);

    @Query("select l.postId as postId, count(l) as total from Like l where l.postId in :postIds group by l.postId")
    List<PostCount> countByPostIdIn(@Param("postIds") List<Long> postIds);

    @Query("select l.postId from Like l where l.userId = :userId and l.postId in :postIds")
    List<Long> findLikedPostIds(@Param("userId") Long userId, @Param("postIds") List<Long> postIds);

    interface PostCount {
        Long getPostId();
        Long getTotal();
    }
}
