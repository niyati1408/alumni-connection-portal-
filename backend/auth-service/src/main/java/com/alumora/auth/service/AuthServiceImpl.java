package com.alumora.auth.service;

import com.alumora.auth.client.AlumniProfileClient;
import com.alumora.auth.client.StudentProfileClient;
import com.alumora.auth.dto.*;
import com.alumora.auth.entity.*;
import com.alumora.auth.exception.AccountInactiveException;
import com.alumora.auth.exception.EmailAlreadyExistsException;
import com.alumora.auth.exception.InvalidCredentialsException;
import com.alumora.auth.exception.InvalidOtpException;
import com.alumora.auth.exception.InvalidRegistrationException;
import com.alumora.auth.exception.InvalidTokenException;
import com.alumora.auth.repository.EmailVerificationTokenRepository;
import com.alumora.auth.repository.PasswordResetTokenRepository;
import com.alumora.auth.repository.RefreshTokenRepository;
import com.alumora.auth.repository.RegistrationOtpRepository;
import com.alumora.auth.repository.UserRepository;
import com.alumora.auth.security.JwtService;
import com.alumora.auth.security.RsaKeyProperties;
import com.alumora.auth.util.SecureTokenGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class AuthServiceImpl implements AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthServiceImpl.class);
    private static final int EMAIL_VERIFICATION_TTL_HOURS = 24;
    private static final int PASSWORD_RESET_TTL_MINUTES = 30;
    private static final int OTP_TTL_MINUTES = 10;

    private final UserRepository userRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final RegistrationOtpRepository registrationOtpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RsaKeyProperties keyProperties;
    private final StudentProfileClient studentProfileClient;
    private final AlumniProfileClient alumniProfileClient;
    private final NotificationDispatcher notificationDispatcher;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthServiceImpl(UserRepository userRepository,
                            EmailVerificationTokenRepository emailVerificationTokenRepository,
                            PasswordResetTokenRepository passwordResetTokenRepository,
                            RefreshTokenRepository refreshTokenRepository,
                            RegistrationOtpRepository registrationOtpRepository,
                            PasswordEncoder passwordEncoder,
                            JwtService jwtService,
                            RsaKeyProperties keyProperties,
                            StudentProfileClient studentProfileClient,
                            AlumniProfileClient alumniProfileClient,
                            NotificationDispatcher notificationDispatcher) {
        this.userRepository = userRepository;
        this.emailVerificationTokenRepository = emailVerificationTokenRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.registrationOtpRepository = registrationOtpRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.keyProperties = keyProperties;
        this.studentProfileClient = studentProfileClient;
        this.alumniProfileClient = alumniProfileClient;
        this.notificationDispatcher = notificationDispatcher;
    }

    @Override
    @Transactional
    public void sendRegistrationOtp(SendOtpRequest request) {
        if (request.role() == Role.ADMIN) {
            throw new InvalidRegistrationException("The ADMIN role cannot be self-registered");
        }

        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new EmailAlreadyExistsException(normalizedEmail);
        }

        // Clear existing unverified OTP records for this email
        registrationOtpRepository.deleteAllByEmail(normalizedEmail);

        // Generate a 6-digit numeric OTP
        int code = 100000 + secureRandom.nextInt(900000);
        String otp = String.valueOf(code);

        RegistrationOtp registrationOtp = new RegistrationOtp();
        registrationOtp.setEmail(normalizedEmail);
        registrationOtp.setOtp(otp);
        registrationOtp.setExpiresAt(Instant.now().plus(OTP_TTL_MINUTES, ChronoUnit.MINUTES));
        registrationOtpRepository.save(registrationOtp);

        log.info("Generated registration OTP for email: {}", normalizedEmail);
        notificationDispatcher.sendRegistrationOtp(normalizedEmail, request.fullName().trim(), otp);
    }

    @Override
    public void verifyOtp(VerifyOtpRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        RegistrationOtp registrationOtp = registrationOtpRepository
                .findTopByEmailAndUsedFalseOrderByCreatedAtDesc(normalizedEmail)
                .orElseThrow(() -> new InvalidOtpException("Verification code has expired or was not requested. Please request a new OTP."));

        if (registrationOtp.isExpired()) {
            throw new InvalidOtpException("Verification code has expired. Please request a new OTP.");
        }

        if (registrationOtp.getAttemptCount() >= 5) {
            throw new InvalidOtpException("Too many failed attempts. Please request a new OTP.");
        }

        if (!registrationOtp.getOtp().equals(request.otp().trim())) {
            registrationOtp.setAttemptCount(registrationOtp.getAttemptCount() + 1);
            registrationOtpRepository.save(registrationOtp);
            throw new InvalidOtpException("Invalid verification code. Please check and try again.");
        }
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Critical: ADMIN is never a self-service role.
        if (request.role() == Role.ADMIN) {
            throw new InvalidRegistrationException("The ADMIN role cannot be self-registered");
        }

        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new EmailAlreadyExistsException(normalizedEmail);
        }

        // Verify OTP
        RegistrationOtp registrationOtp = registrationOtpRepository
                .findTopByEmailAndUsedFalseOrderByCreatedAtDesc(normalizedEmail)
                .orElseThrow(() -> new InvalidOtpException("Verification code has expired or was not found. Please request a new OTP."));

        if (registrationOtp.isExpired()) {
            throw new InvalidOtpException("Verification code has expired. Please request a new OTP.");
        }

        if (registrationOtp.getAttemptCount() >= 5) {
            throw new InvalidOtpException("Too many failed attempts. Please request a new OTP.");
        }

        if (!registrationOtp.getOtp().equals(request.otp().trim())) {
            registrationOtp.setAttemptCount(registrationOtp.getAttemptCount() + 1);
            registrationOtpRepository.save(registrationOtp);
            throw new InvalidOtpException("Invalid verification code. Please check and try again.");
        }

        // Mark OTP as used
        registrationOtp.setUsed(true);
        registrationOtpRepository.save(registrationOtp);

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setFullName(request.fullName().trim());
        user.setRole(request.role());
        user.setEmailVerified(true);
        user = userRepository.save(user);

        createInitialProfile(user);

        return issueTokens(user);
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(InvalidCredentialsException::new);

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new InvalidCredentialsException();
        }
        if (!user.isActive()) {
            throw new AccountInactiveException();
        }

        return issueTokens(user);
    }

    @Override
    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        String hash = SecureTokenGenerator.hash(request.refreshToken());
        RefreshToken existing = refreshTokenRepository.findByTokenHash(hash)
                .filter(RefreshToken::isValid)
                .orElseThrow(() -> new InvalidTokenException("Invalid or expired refresh token"));

        User user = userRepository.findById(existing.getUserId())
                .orElseThrow(() -> new InvalidTokenException("User no longer exists"));

        // Rotate: revoke the used refresh token and issue a brand new pair.
        existing.setRevokedAt(Instant.now());
        refreshTokenRepository.save(existing);

        return issueTokens(user);
    }

    @Override
    @Transactional
    public void logout(RefreshTokenRequest request) {
        String hash = SecureTokenGenerator.hash(request.refreshToken());
        refreshTokenRepository.findByTokenHash(hash).ifPresent(token -> {
            token.setRevokedAt(Instant.now());
            refreshTokenRepository.save(token);
        });
    }

    @Override
    @Transactional
    public void verifyEmail(String token) {
        EmailVerificationToken evt = emailVerificationTokenRepository.findByToken(token)
                .orElseThrow(() -> new InvalidTokenException("Invalid verification token"));

        if (evt.isUsed() || evt.isExpired()) {
            throw new InvalidTokenException("This verification link has expired or was already used");
        }

        User user = userRepository.findById(evt.getUserId())
                .orElseThrow(() -> new InvalidTokenException("User no longer exists"));
        user.setEmailVerified(true);
        userRepository.save(user);

        evt.setUsedAt(Instant.now());
        emailVerificationTokenRepository.save(evt);
    }

    @Override
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        // Deliberately don't reveal whether the account exists — same response either way.
        userRepository.findByEmail(normalizedEmail).ifPresent(user -> {
            String resetToken = SecureTokenGenerator.generate();
            PasswordResetToken prt = new PasswordResetToken();
            prt.setUserId(user.getId());
            prt.setToken(resetToken);
            prt.setExpiresAt(Instant.now().plus(PASSWORD_RESET_TTL_MINUTES, ChronoUnit.MINUTES));
            passwordResetTokenRepository.save(prt);

            notificationDispatcher.sendPasswordResetEmail(user, resetToken);
        });
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken prt = passwordResetTokenRepository.findByToken(request.token())
                .orElseThrow(() -> new InvalidTokenException("Invalid reset token"));

        if (prt.isUsed() || prt.isExpired()) {
            throw new InvalidTokenException("This reset link has expired or was already used");
        }

        User user = userRepository.findById(prt.getUserId())
                .orElseThrow(() -> new InvalidTokenException("User no longer exists"));
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        prt.setUsedAt(Instant.now());
        passwordResetTokenRepository.save(prt);

        // Password changed — every existing session must re-authenticate.
        revokeAllRefreshTokens(user.getId());
    }

    @Override
    public UserSummary getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new InvalidTokenException("User no longer exists"));
        return UserSummary.from(user);
    }

    @Override
    public InternalUserResponse getInternalUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new InvalidTokenException("User no longer exists"));
        return InternalUserResponse.from(user);
    }

    @Override
    @Transactional(readOnly = true)
    public InternalAuthStatsResponse getInternalStatistics() {
        long activeStudents = userRepository.countByRoleAndActiveTrue(Role.STUDENT);
        long totalAlumni = userRepository.countByRoleAndActiveTrue(Role.ALUMNI);
        var activeAlumniUserIds = userRepository.findIdsByRoleAndActiveTrue(Role.ALUMNI);
        return new InternalAuthStatsResponse(activeStudents, totalAlumni, activeAlumniUserIds);
    }

    @Override
    public org.springframework.data.domain.Page<AdminUserResponse> listUsersForAdmin(org.springframework.data.domain.Pageable pageable) {
        return userRepository.findAll(pageable).map(AdminUserResponse::from);
    }

    @Override
    @Transactional
    public AdminUserResponse setUserActive(Long userId, boolean active) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new InvalidTokenException("User no longer exists"));
        user.setActive(active);
        return AdminUserResponse.from(userRepository.save(user));
    }

    private AuthResponse issueTokens(User user) {
        String accessToken = jwtService.generateAccessToken(user);

        String rawRefreshToken = SecureTokenGenerator.generate();
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUserId(user.getId());
        refreshToken.setTokenHash(SecureTokenGenerator.hash(rawRefreshToken));
        refreshToken.setExpiresAt(Instant.now().plus(keyProperties.refreshTokenTtlDays(), ChronoUnit.DAYS));
        refreshTokenRepository.save(refreshToken);

        return AuthResponse.of(accessToken, rawRefreshToken, jwtService.getAccessTokenTtlSeconds(), UserSummary.from(user));
    }

    private void revokeAllRefreshTokens(Long userId) {
        Instant now = Instant.now();
        refreshTokenRepository.findAllByUserIdAndRevokedAtIsNullAndExpiresAtAfter(userId, now)
                .forEach(t -> {
                    t.setRevokedAt(now);
                    refreshTokenRepository.save(t);
                });
    }

    private void createInitialProfile(User user) {
        try {
            if (user.getRole() == Role.STUDENT) {
                studentProfileClient.createInitialProfile(new StudentProfileClient.CreateProfileRequest(user.getId(), user.getFullName()));
            } else if (user.getRole() == Role.ALUMNI) {
                alumniProfileClient.createInitialProfile(new AlumniProfileClient.CreateProfileRequest(user.getId(), user.getFullName()));
            }
        } catch (Exception e) {
            // Student/Alumni Service may not be up yet in this environment (or is briefly
            // unavailable) — registration must still succeed. The profile gets created
            // lazily on first profile-service visit as a fallback.
            log.warn("Could not pre-create profile for user {} ({}): {}", user.getId(), user.getRole(), e.getMessage());
        }
    }

}
