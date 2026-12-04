package com.alumora.auth.service;

import com.alumora.auth.dto.*;

public interface AuthService {
    void sendRegistrationOtp(SendOtpRequest request);
    void verifyOtp(VerifyOtpRequest request);
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse refresh(RefreshTokenRequest request);
    void logout(RefreshTokenRequest request);
    void verifyEmail(String token);
    void forgotPassword(ForgotPasswordRequest request);
    void resetPassword(ResetPasswordRequest request);
    UserSummary getCurrentUser(Long userId);
    InternalUserResponse getInternalUser(Long userId);
    InternalAuthStatsResponse getInternalStatistics();

    org.springframework.data.domain.Page<AdminUserResponse> listUsersForAdmin(org.springframework.data.domain.Pageable pageable);
    AdminUserResponse setUserActive(Long userId, boolean active);
}
