package com.alumora.community.service;

import com.alumora.community.dto.*;
import com.alumora.community.entity.DiscussionReply;
import com.alumora.community.entity.DiscussionThread;
import com.alumora.community.exception.NotOwnerException;
import com.alumora.community.exception.ThreadNotFoundException;
import com.alumora.community.repository.DiscussionReplyRepository;
import com.alumora.community.repository.DiscussionThreadRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class DiscussionServiceImpl implements DiscussionService {

    private final DiscussionThreadRepository threadRepository;
    private final DiscussionReplyRepository replyRepository;

    public DiscussionServiceImpl(DiscussionThreadRepository threadRepository, DiscussionReplyRepository replyRepository) {
        this.threadRepository = threadRepository;
        this.replyRepository = replyRepository;
    }

    @Override
    @Transactional
    public ThreadResponse createThread(Long authorId, String authorFullName, CreateThreadRequest request) {
        DiscussionThread thread = new DiscussionThread();
        thread.setTitle(request.title());
        thread.setCategory(request.category());
        thread.setCreatedById(authorId);
        thread.setCreatedByFullName(authorFullName);
        thread = threadRepository.save(thread);
        return ThreadResponse.from(thread, 0);
    }

    @Override
    public Page<ThreadResponse> listThreads(String category, Pageable pageable) {
        Page<DiscussionThread> page = StringUtils.hasText(category)
                ? threadRepository.findByDeletedFalseAndCategoryOrderByCreatedAtDesc(category, pageable)
                : threadRepository.findByDeletedFalseOrderByCreatedAtDesc(pageable);
        return page.map(t -> ThreadResponse.from(t, replyRepository.countByThreadId(t.getId())));
    }

    @Override
    public ThreadResponse getThread(Long threadId) {
        DiscussionThread thread = findActiveOrThrow(threadId);
        return ThreadResponse.from(thread, replyRepository.countByThreadId(threadId));
    }

    @Override
    @Transactional
    public void deleteThread(Long threadId, Long requesterId, String requesterRole) {
        DiscussionThread thread = findActiveOrThrow(threadId);
        if (!thread.getCreatedById().equals(requesterId) && !"ADMIN".equals(requesterRole)) {
            throw new NotOwnerException("You can only delete your own threads");
        }
        thread.setDeleted(true);
        threadRepository.save(thread);
    }

    @Override
    @Transactional
    public ReplyResponse addReply(Long threadId, Long authorId, String authorFullName, CreateReplyRequest request) {
        findActiveOrThrow(threadId);

        DiscussionReply reply = new DiscussionReply();
        reply.setThreadId(threadId);
        reply.setAuthorId(authorId);
        reply.setAuthorFullName(authorFullName);
        reply.setContent(request.content());
        return ReplyResponse.from(replyRepository.save(reply));
    }

    @Override
    public Page<ReplyResponse> listReplies(Long threadId, Pageable pageable) {
        findActiveOrThrow(threadId);
        return replyRepository.findByThreadIdOrderByCreatedAtAsc(threadId, pageable).map(ReplyResponse::from);
    }

    private DiscussionThread findActiveOrThrow(Long threadId) {
        return threadRepository.findById(threadId)
                .filter(t -> !t.isDeleted())
                .orElseThrow(() -> new ThreadNotFoundException("Discussion thread not found"));
    }
}
