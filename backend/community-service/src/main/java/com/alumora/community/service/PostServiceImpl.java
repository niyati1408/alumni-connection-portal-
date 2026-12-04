package com.alumora.community.service;

import com.alumora.community.dto.*;
import com.alumora.community.entity.Comment;
import com.alumora.community.entity.Post;
import com.alumora.community.exception.NotOwnerException;
import com.alumora.community.exception.PostNotFoundException;
import com.alumora.community.repository.CommentRepository;
import com.alumora.community.repository.LikeRepository;
import com.alumora.community.repository.PostRepository;
import com.alumora.community.repository.SavedPostRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

@Service
public class PostServiceImpl implements PostService {

    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final LikeRepository likeRepository;
    private final SavedPostRepository savedPostRepository;
    private final NotificationDispatcher notificationDispatcher;

    public PostServiceImpl(PostRepository postRepository, CommentRepository commentRepository, LikeRepository likeRepository,
                            SavedPostRepository savedPostRepository, NotificationDispatcher notificationDispatcher) {
        this.postRepository = postRepository;
        this.commentRepository = commentRepository;
        this.likeRepository = likeRepository;
        this.savedPostRepository = savedPostRepository;
        this.notificationDispatcher = notificationDispatcher;
    }

    @Override
    @Transactional
    public PostResponse createPost(Long authorId, String authorRole, String authorFullName, CreatePostRequest request) {
        Post post = new Post();
        post.setAuthorId(authorId);
        post.setAuthorRole(authorRole);
        post.setAuthorFullName(authorFullName);
        post.setContent(request.content());
        post.setImageUrl(request.imageUrl());
        post = postRepository.save(post);
        return toResponse(post, authorId);
    }

    @Override
    public Page<PostResponse> listFeed(Long viewerId, Pageable pageable) {
        Page<Post> page = postRepository.findByDeletedFalseOrderByCreatedAtDesc(pageable);
        return page.map(toBatchResponseMapper(page.getContent(), viewerId));
    }

    @Override
    public PostResponse getPost(Long postId, Long viewerId) {
        return toResponse(findActiveOrThrow(postId), viewerId);
    }

    @Override
    @Transactional
    public void deletePost(Long postId, Long requesterId, String requesterRole) {
        Post post = findActiveOrThrow(postId);
        if (!post.getAuthorId().equals(requesterId) && !"ADMIN".equals(requesterRole)) {
            throw new NotOwnerException("You can only delete your own posts");
        }
        post.setDeleted(true);
        postRepository.save(post);
    }

    @Override
    @Transactional
    public CommentResponse addComment(Long postId, Long authorId, String authorFullName, CreateCommentRequest request) {
        Post post = findActiveOrThrow(postId);

        Comment comment = new Comment();
        comment.setPostId(postId);
        comment.setAuthorId(authorId);
        comment.setAuthorFullName(authorFullName);
        comment.setContent(request.content());
        comment = commentRepository.save(comment);

        notificationDispatcher.notifyPostInteraction(post.getAuthorId(), authorId, authorFullName, "COMMENT", postId);

        return CommentResponse.from(comment);
    }

    @Override
    public Page<CommentResponse> listComments(Long postId, Pageable pageable) {
        findActiveOrThrow(postId);
        return commentRepository.findByPostIdAndDeletedFalseOrderByCreatedAtAsc(postId, pageable).map(CommentResponse::from);
    }

    @Override
    @Transactional
    public void deleteComment(Long postId, Long commentId, Long requesterId, String requesterRole) {
        Comment comment = commentRepository.findById(commentId)
                .filter(c -> c.getPostId().equals(postId) && !c.isDeleted())
                .orElseThrow(() -> new PostNotFoundException("Comment not found"));

        if (!comment.getAuthorId().equals(requesterId) && !"ADMIN".equals(requesterRole)) {
            throw new NotOwnerException("You can only delete your own comments");
        }
        comment.setDeleted(true);
        commentRepository.save(comment);
    }

    @Override
    @Transactional
    public void likePost(Long postId, Long userId, String userFullName) {
        Post post = findActiveOrThrow(postId);
        if (likeRepository.findByPostIdAndUserId(postId, userId).isPresent()) {
            return; // idempotent
        }
        com.alumora.community.entity.Like like = new com.alumora.community.entity.Like();
        like.setPostId(postId);
        like.setUserId(userId);
        likeRepository.save(like);

        notificationDispatcher.notifyPostInteraction(post.getAuthorId(), userId, userFullName, "LIKE", postId);
    }

    @Override
    @Transactional
    public void unlikePost(Long postId, Long userId) {
        likeRepository.deleteByPostIdAndUserId(postId, userId);
    }

    @Override
    @Transactional
    public void savePost(Long postId, Long userId) {
        findActiveOrThrow(postId);
        if (savedPostRepository.findByPostIdAndUserId(postId, userId).isPresent()) {
            return;
        }
        com.alumora.community.entity.SavedPost saved = new com.alumora.community.entity.SavedPost();
        saved.setPostId(postId);
        saved.setUserId(userId);
        savedPostRepository.save(saved);
    }

    @Override
    @Transactional
    public void unsavePost(Long postId, Long userId) {
        savedPostRepository.deleteByPostIdAndUserId(postId, userId);
    }

    @Override
    public Page<PostResponse> listSaved(Long userId, Pageable pageable) {
        // Skip posts that were deleted after being saved — must not leak null entries into the JSON array.
        // totalElements can slightly overcount in that rare case; harmless (at worst one short page near the boundary).
        Page<com.alumora.community.entity.SavedPost> savedPage = savedPostRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        List<Post> posts = savedPage.getContent().stream()
                .map(saved -> postRepository.findById(saved.getPostId()).filter(p -> !p.isDeleted()).orElse(null))
                .filter(Objects::nonNull)
                .toList();
        List<PostResponse> content = posts.stream().map(toBatchResponseMapper(posts, userId)).toList();
        return new PageImpl<>(content, pageable, savedPage.getTotalElements());
    }

    private PostResponse toResponse(Post post, Long viewerId) {
        long likeCount = likeRepository.countByPostId(post.getId());
        long commentCount = commentRepository.countByPostIdAndDeletedFalse(post.getId());
        boolean likedByMe = likeRepository.findByPostIdAndUserId(post.getId(), viewerId).isPresent();
        boolean savedByMe = savedPostRepository.findByPostIdAndUserId(post.getId(), viewerId).isPresent();
        return PostResponse.from(post, likeCount, commentCount, likedByMe, savedByMe);
    }

    /**
     * Resolves like/comment counts and this viewer's liked/saved flags for a whole page of
     * posts in 4 queries total instead of 4-per-post — a feed page of 10 was 40 queries before.
     */
    private java.util.function.Function<Post, PostResponse> toBatchResponseMapper(List<Post> posts, Long viewerId) {
        List<Long> postIds = posts.stream().map(Post::getId).toList();
        if (postIds.isEmpty()) {
            return post -> PostResponse.from(post, 0, 0, false, false);
        }

        Map<Long, Long> likeCounts = new HashMap<>();
        likeRepository.countByPostIdIn(postIds).forEach(c -> likeCounts.put(c.getPostId(), c.getTotal()));

        Map<Long, Long> commentCounts = new HashMap<>();
        commentRepository.countByPostIdIn(postIds).forEach(c -> commentCounts.put(c.getPostId(), c.getTotal()));

        Set<Long> likedPostIds = new HashSet<>(likeRepository.findLikedPostIds(viewerId, postIds));
        Set<Long> savedPostIds = new HashSet<>(savedPostRepository.findSavedPostIds(viewerId, postIds));

        return post -> PostResponse.from(
                post,
                likeCounts.getOrDefault(post.getId(), 0L),
                commentCounts.getOrDefault(post.getId(), 0L),
                likedPostIds.contains(post.getId()),
                savedPostIds.contains(post.getId())
        );
    }

    private Post findActiveOrThrow(Long postId) {
        return postRepository.findById(postId)
                .filter(p -> !p.isDeleted())
                .orElseThrow(() -> new PostNotFoundException("Post not found"));
    }
}
