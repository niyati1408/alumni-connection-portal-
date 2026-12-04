package com.alumora.admin.service;

import com.alumora.admin.client.*;
import com.alumora.admin.dto.AnalyticsResponse;
import com.alumora.admin.dto.ModerationActionResponse;
import com.alumora.admin.dto.PageResult;
import com.alumora.admin.dto.external.AdminUserView;
import com.alumora.admin.dto.external.AlumniDirectoryView;
import com.alumora.admin.dto.external.EventView;
import com.alumora.admin.dto.external.PostView;
import com.alumora.admin.entity.ModerationAction;
import com.alumora.admin.repository.ModerationActionRepository;
import com.alumora.admin.security.AuthenticatedUser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.function.LongSupplier;

@Service
public class AdminServiceImpl implements AdminService {

    private static final Logger log = LoggerFactory.getLogger(AdminServiceImpl.class);

    private final AuthAdminClient authClient;
    private final AlumniAdminClient alumniClient;
    private final StudentAdminClient studentClient;
    private final CommunityAdminClient communityClient;
    private final EventAdminClient eventClient;
    private final ModerationActionRepository moderationActionRepository;

    public AdminServiceImpl(AuthAdminClient authClient, AlumniAdminClient alumniClient, StudentAdminClient studentClient,
                             CommunityAdminClient communityClient, EventAdminClient eventClient,
                             ModerationActionRepository moderationActionRepository) {
        this.authClient = authClient;
        this.alumniClient = alumniClient;
        this.studentClient = studentClient;
        this.communityClient = communityClient;
        this.eventClient = eventClient;
        this.moderationActionRepository = moderationActionRepository;
    }

    @Override
    public AnalyticsResponse getAnalytics() {
        // Every number here is a live totalElements from the owning service's own paginated
        // endpoint (size=1, we only need the count) — never duplicated/cached locally, and a
        // single service being briefly unavailable degrades that one count to 0 rather than
        // failing the whole dashboard.
        long totalAlumni = safeCount(() -> alumniClient.countAll(0, 1).totalElements());
        long pendingVerifications = safeCount(() -> alumniClient.listUnverified(0, 1).totalElements());

        return new AnalyticsResponse(
                safeCount(() -> authClient.listUsers(0, 1).totalElements()),
                safeCount(() -> studentClient.countAll(0, 1).totalElements()),
                totalAlumni,
                totalAlumni - pendingVerifications,
                pendingVerifications,
                safeCount(() -> communityClient.listPosts(0, 1).totalElements()),
                safeCount(() -> communityClient.listThreads(0, 1).totalElements()),
                safeCount(() -> eventClient.listEvents("upcoming", 0, 1).totalElements())
        );
    }

    @Override
    public PageResult<AdminUserView> listUsers(int page, int size) {
        return authClient.listUsers(page, size);
    }

    @Override
    @Transactional
    public AdminUserView setUserActive(Long userId, boolean active, AuthenticatedUser moderator) {
        AdminUserView result = authClient.setActive(userId, new AuthAdminClient.SetActiveRequest(active));
        logAction(moderator, "USER_ACCOUNT", String.valueOf(userId), active ? "ACTIVATE" : "DEACTIVATE", null);
        return result;
    }

    @Override
    public PageResult<AlumniDirectoryView> listUnverifiedAlumni(int page, int size) {
        return alumniClient.listUnverified(page, size);
    }

    @Override
    @Transactional
    public void verifyAlumni(Long userId, AuthenticatedUser moderator) {
        alumniClient.verify(userId);
        logAction(moderator, "ALUMNI_PROFILE", String.valueOf(userId), "VERIFY", null);
    }

    @Override
    public PageResult<PostView> listPosts(int page, int size) {
        return communityClient.listPosts(page, size);
    }

    @Override
    @Transactional
    public void deletePost(Long postId, AuthenticatedUser moderator, String reason) {
        communityClient.deletePost(postId);
        logAction(moderator, "POST", String.valueOf(postId), "DELETE", reason);
    }

    @Override
    public PageResult<EventView> listEvents(String when, int page, int size) {
        return eventClient.listEvents(when, page, size);
    }

    @Override
    @Transactional
    public void cancelEvent(Long eventId, AuthenticatedUser moderator, String reason) {
        eventClient.cancelEvent(eventId);
        logAction(moderator, "EVENT", String.valueOf(eventId), "CANCEL", reason);
    }

    @Override
    public Page<ModerationActionResponse> getModerationLog(Pageable pageable) {
        return moderationActionRepository.findAllByOrderByCreatedAtDesc(pageable).map(ModerationActionResponse::from);
    }

    private void logAction(AuthenticatedUser moderator, String targetType, String targetId, String action, String reason) {
        ModerationAction entry = new ModerationAction();
        entry.setModeratorId(moderator.userId());
        entry.setModeratorFullName(moderator.fullName());
        entry.setTargetType(targetType);
        entry.setTargetId(targetId);
        entry.setAction(action);
        entry.setReason(reason);
        moderationActionRepository.save(entry);
    }

    private long safeCount(LongSupplier supplier) {
        try {
            return supplier.getAsLong();
        } catch (Exception e) {
            log.warn("Could not fetch a live count for the analytics dashboard: {}", e.getMessage());
            return 0;
        }
    }
}
