package com.alumora.community.service;

import com.alumora.community.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface DiscussionService {
    ThreadResponse createThread(Long authorId, String authorFullName, CreateThreadRequest request);
    Page<ThreadResponse> listThreads(String category, Pageable pageable);
    ThreadResponse getThread(Long threadId);
    void deleteThread(Long threadId, Long requesterId, String requesterRole);

    ReplyResponse addReply(Long threadId, Long authorId, String authorFullName, CreateReplyRequest request);
    Page<ReplyResponse> listReplies(Long threadId, Pageable pageable);
}
