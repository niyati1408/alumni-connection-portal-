package com.alumora.admin.service;

import com.alumora.admin.dto.AnalyticsResponse;
import com.alumora.admin.dto.ModerationActionResponse;
import com.alumora.admin.dto.PageResult;
import com.alumora.admin.dto.external.AdminUserView;
import com.alumora.admin.dto.external.AlumniDirectoryView;
import com.alumora.admin.dto.external.EventView;
import com.alumora.admin.dto.external.PostView;
import com.alumora.admin.security.AuthenticatedUser;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface AdminService {
    AnalyticsResponse getAnalytics();

    PageResult<AdminUserView> listUsers(int page, int size);
    AdminUserView setUserActive(Long userId, boolean active, AuthenticatedUser moderator);

    PageResult<AlumniDirectoryView> listUnverifiedAlumni(int page, int size);
    void verifyAlumni(Long userId, AuthenticatedUser moderator);

    PageResult<PostView> listPosts(int page, int size);
    void deletePost(Long postId, AuthenticatedUser moderator, String reason);

    PageResult<EventView> listEvents(String when, int page, int size);
    void cancelEvent(Long eventId, AuthenticatedUser moderator, String reason);

    Page<ModerationActionResponse> getModerationLog(Pageable pageable);
}
