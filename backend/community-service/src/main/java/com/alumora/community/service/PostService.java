package com.alumora.community.service;

import com.alumora.community.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface PostService {
    PostResponse createPost(Long authorId, String authorRole, String authorFullName, CreatePostRequest request);
    Page<PostResponse> listFeed(Long viewerId, Pageable pageable);
    PostResponse getPost(Long postId, Long viewerId);
    void deletePost(Long postId, Long requesterId, String requesterRole);

    CommentResponse addComment(Long postId, Long authorId, String authorFullName, CreateCommentRequest request);
    Page<CommentResponse> listComments(Long postId, Pageable pageable);
    void deleteComment(Long postId, Long commentId, Long requesterId, String requesterRole);

    void likePost(Long postId, Long userId, String userFullName);
    void unlikePost(Long postId, Long userId);

    void savePost(Long postId, Long userId);
    void unsavePost(Long postId, Long userId);
    Page<PostResponse> listSaved(Long userId, Pageable pageable);
}
