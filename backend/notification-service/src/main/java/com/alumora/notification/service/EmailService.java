package com.alumora.notification.service;

import com.alumora.notification.dto.TestEmailResponse;
import com.alumora.notification.entity.EmailLog;
import com.alumora.notification.entity.EmailStatus;
import com.alumora.notification.repository.EmailLogRepository;
import jakarta.annotation.PostConstruct;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.MailException;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Recover;
import org.springframework.retry.annotation.Retryable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.io.UnsupportedEncodingException;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Map;

/**
 * Reusable email service supporting HTML templates, raw HTML, and plain-text emails
 * via Gmail SMTP (STARTTLS on port 587).
 *
 * All asynchronous operations log to EmailLog for auditability without blocking calling threads.
 * Synchronous test operations provide immediate diagnostics without exposing credentials.
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private static final DateTimeFormatter ISO_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss z")
            .withZone(ZoneId.of("Asia/Kolkata"));

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final EmailLogRepository emailLogRepository;

    private final String fromAddress;
    private final String smtpHost;
    private final int smtpPort;
    private final String smtpPassword;

    public EmailService(
            JavaMailSender mailSender,
            TemplateEngine templateEngine,
            EmailLogRepository emailLogRepository,
            @Value("${spring.mail.username:alumora.connect12@gmail.com}") String fromAddress,
            @Value("${spring.mail.host:smtp.gmail.com}") String smtpHost,
            @Value("${spring.mail.port:587}") int smtpPort,
            @Value("${spring.mail.password:}") String smtpPassword) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
        this.emailLogRepository = emailLogRepository;
        this.fromAddress = fromAddress;
        this.smtpHost = smtpHost;
        this.smtpPort = smtpPort;
        this.smtpPassword = smtpPassword;
    }

    @PostConstruct
    public void validateSmtpConfiguration() {
        log.info("==================================================================");
        log.info("📧 Initializing Alumora SMTP Email Service");
        log.info("   Provider:   Gmail");
        log.info("   Host:       {}:{}", smtpHost, smtpPort);
        log.info("   Encryption: STARTTLS");
        log.info("   Sender:     {}", fromAddress);

        if (isPasswordConfigured()) {
            log.info("   Password:   [CONFIGURED]");
        } else {
            log.warn("   Password:   [NOT CONFIGURED / PLACEHOLDER]");
            log.warn("   ⚠️  SMTP_PASSWORD in .env contains a placeholder or is empty.");
            log.warn("       Live outbound emails will fail until a 16-character Google App");
            log.warn("       Password is generated at https://myaccount.google.com/apppasswords");
            log.warn("       and stored in .env as SMTP_PASSWORD=<google_app_password>.");
        }
        log.info("==================================================================");
    }

    public boolean isPasswordConfigured() {
        if (smtpPassword == null || smtpPassword.isBlank()) {
            return false;
        }
        String p = smtpPassword.trim().toLowerCase();
        return !p.equals("your_google_app_password")
                && !p.equals("dummy_password")
                && !p.equals("replace_with_gmail_app_password")
                && !p.equals("change_me");
    }

    public String getSmtpHost() {
        return smtpHost;
    }

    public int getSmtpPort() {
        return smtpPort;
    }

    public String getFromAddress() {
        return fromAddress;
    }

    /**
     * Renders a Thymeleaf template and sends it asynchronously with retry-on-failure.
     * Backwards-compatible signature used by NotificationEventServiceImpl.
     */
    @Async
    @Retryable(retryFor = MailException.class, maxAttempts = 3, backoff = @Backoff(delay = 2000, multiplier = 2))
    public void send(Long userId, String templateName, String toAddress, String subject, Map<String, Object> variables) {
        Context context = new Context();
        context.setVariables(variables);
        String html = templateEngine.process("email/" + templateName, context);

        if (variables.containsKey("otp")) {
            log.info("📧 [REGISTRATION OTP] Verification OTP for {}: {}", toAddress, variables.get("otp"));
        }

        try {
            sendMimeInternal(toAddress, subject, html, true);
            logAttempt(userId, templateName, toAddress, EmailStatus.SENT, null, Instant.now());
            log.info("Email '{}' sent successfully to {}", templateName, toAddress);
        } catch (MessagingException e) {
            log.error("Failed to build email '{}' for {}: {}", templateName, toAddress, e.getMessage());
            logAttempt(userId, templateName, toAddress, EmailStatus.FAILED, e.getMessage(), null);
        } catch (MailAuthenticationException e) {
            log.error("SMTP Authentication failed while sending email '{}' to {}. Check SMTP_EMAIL and SMTP_PASSWORD.",
                    templateName, toAddress);
            logAttempt(userId, templateName, toAddress, EmailStatus.FAILED, "SMTP Authentication Failed: " + e.getMessage(), null);
            throw e;
        } catch (MailException e) {
            log.warn("Transient mail error sending '{}' to {}: {}. Will retry.", templateName, toAddress, e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("Unexpected error sending email '{}' to {}: {}", templateName, toAddress, e.getMessage());
            logAttempt(userId, templateName, toAddress, EmailStatus.FAILED, e.getMessage(), null);
        }
    }

    /**
     * Alias for send() with template.
     */
    public void sendTemplate(Long userId, String templateName, String toAddress, String subject, Map<String, Object> variables) {
        send(userId, templateName, toAddress, subject, variables);
    }

    /**
     * Sends a plain-text email asynchronously.
     */
    @Async
    public void sendPlainText(String toAddress, String subject, String textBody) {
        sendPlainText(null, toAddress, subject, textBody);
    }

    /**
     * Sends a plain-text email asynchronously with associated user ID.
     */
    @Async
    public void sendPlainText(Long userId, String toAddress, String subject, String textBody) {
        try {
            sendMimeInternal(toAddress, subject, textBody, false);
            logAttempt(userId, "plain-text", toAddress, EmailStatus.SENT, null, Instant.now());
            log.info("Plain-text email sent successfully to {}", toAddress);
        } catch (Exception e) {
            log.error("Failed to send plain-text email to {}: {}", toAddress, e.getMessage());
            logAttempt(userId, "plain-text", toAddress, EmailStatus.FAILED, e.getMessage(), null);
        }
    }

    /**
     * Sends raw HTML email asynchronously.
     */
    @Async
    public void sendHtml(String toAddress, String subject, String htmlBody) {
        sendHtml(null, toAddress, subject, htmlBody);
    }

    /**
     * Sends raw HTML email asynchronously with associated user ID.
     */
    @Async
    public void sendHtml(Long userId, String toAddress, String subject, String htmlBody) {
        try {
            sendMimeInternal(toAddress, subject, htmlBody, true);
            logAttempt(userId, "raw-html", toAddress, EmailStatus.SENT, null, Instant.now());
            log.info("HTML email sent successfully to {}", toAddress);
        } catch (Exception e) {
            log.error("Failed to send HTML email to {}: {}", toAddress, e.getMessage());
            logAttempt(userId, "raw-html", toAddress, EmailStatus.FAILED, e.getMessage(), null);
        }
    }

    /**
     * Synchronously test SMTP connectivity and send a verification email.
     * Provides immediate diagnostics without leaking credentials.
     */
    public TestEmailResponse testSmtpConnection(String toAddress, String customSubject, String customMessage) {
        Instant now = Instant.now();

        if (toAddress == null || toAddress.isBlank()) {
            return new TestEmailResponse(
                    false,
                    toAddress,
                    smtpHost,
                    smtpPort,
                    fromAddress,
                    "Recipient email cannot be empty.",
                    "Validation error: Missing recipient email address.",
                    now
            );
        }

        if (!isPasswordConfigured()) {
            String warningMsg = "SMTP password is not configured or is still using a placeholder in .env.";
            String instructions = "Please set a valid 16-character Google App Password in .env (SMTP_PASSWORD=xxxx xxxx xxxx xxxx). " +
                    "To generate one: Google Account -> Security -> 2-Step Verification -> App passwords.";
            log.warn("Test email requested to {} but SMTP_PASSWORD is not configured.", toAddress);
            return new TestEmailResponse(
                    false,
                    toAddress,
                    smtpHost,
                    smtpPort,
                    fromAddress,
                    warningMsg,
                    instructions,
                    now
            );
        }

        String subject = (customSubject != null && !customSubject.isBlank())
                ? customSubject
                : "Alumora - SMTP Connectivity Test";

        Context context = new Context();
        context.setVariables(Map.of(
                "smtpHost", smtpHost,
                "smtpPort", smtpPort,
                "smtpEmail", fromAddress,
                "recipient", toAddress,
                "timestamp", ISO_FORMATTER.format(now),
                "customMessage", (customMessage != null) ? customMessage : ""
        ));

        String htmlBody;
        try {
            htmlBody = templateEngine.process("email/smtp-test", context);
        } catch (Exception e) {
            // Fallback to simple HTML if template fails
            htmlBody = "<h2>Alumora - SMTP Test</h2><p>Connection to Gmail SMTP successful!</p>" +
                    "<p>Delivered from: " + fromAddress + " to: " + toAddress + "</p>";
        }

        try {
            sendMimeInternal(toAddress, subject, htmlBody, true);
            logAttempt(null, "smtp-test", toAddress, EmailStatus.SENT, null, now);
            log.info("✅ SMTP test email sent successfully to {}", toAddress);

            return new TestEmailResponse(
                    true,
                    toAddress,
                    smtpHost,
                    smtpPort,
                    fromAddress,
                    "Test email sent successfully via Gmail SMTP STARTTLS!",
                    null,
                    now
            );
        } catch (MailAuthenticationException e) {
            String errorMsg = "SMTP Authentication failed. Ensure 2-Step Verification is ON and a 16-character " +
                    "Google App Password is set in SMTP_PASSWORD (do not use your regular Google account password).";
            log.error("SMTP Authentication failure for {}: {}", toAddress, e.getMessage());
            logAttempt(null, "smtp-test", toAddress, EmailStatus.FAILED, errorMsg, null);
            return new TestEmailResponse(
                    false,
                    toAddress,
                    smtpHost,
                    smtpPort,
                    fromAddress,
                    "Authentication Failed",
                    errorMsg,
                    now
            );
        } catch (MailSendException e) {
            String errorMsg = "Failed to connect to SMTP server: " + e.getMessage();
            log.error("SMTP Delivery failure for {}: {}", toAddress, e.getMessage());
            logAttempt(null, "smtp-test", toAddress, EmailStatus.FAILED, errorMsg, null);
            return new TestEmailResponse(
                    false,
                    toAddress,
                    smtpHost,
                    smtpPort,
                    fromAddress,
                    "Connection / Delivery Failed",
                    errorMsg,
                    now
            );
        } catch (Exception e) {
            String errorMsg = "Email sending failed: " + e.getMessage();
            log.error("Failed to send test email to {}: {}", toAddress, e.getMessage());
            logAttempt(null, "smtp-test", toAddress, EmailStatus.FAILED, errorMsg, null);
            return new TestEmailResponse(
                    false,
                    toAddress,
                    smtpHost,
                    smtpPort,
                    fromAddress,
                    "Unexpected Error",
                    errorMsg,
                    now
            );
        }
    }

    private void sendMimeInternal(String toAddress, String subject, String content, boolean isHtml)
            throws MessagingException {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

        try {
            helper.setFrom(fromAddress, "Alumora Portal");
        } catch (UnsupportedEncodingException e) {
            helper.setFrom(fromAddress);
        }

        helper.setTo(toAddress);
        helper.setSubject(subject);
        helper.setText(content, isHtml);
        mailSender.send(mimeMessage);
    }

    @Recover
    public void recover(MailException e, Long userId, String templateName, String toAddress, String subject, Map<String, Object> variables) {
        log.error("Giving up sending email '{}' to {} after retries: {}", templateName, toAddress, e.getMessage());
        logAttempt(userId, templateName, toAddress, EmailStatus.FAILED, e.getMessage(), null);
    }

    private void logAttempt(Long userId, String templateName, String toAddress, EmailStatus status, String errorMessage, Instant sentAt) {
        try {
            EmailLog entry = new EmailLog();
            entry.setUserId(userId);
            entry.setTemplateName(templateName);
            entry.setToAddress(toAddress);
            entry.setStatus(status);
            entry.setErrorMessage(errorMessage);
            entry.setAttemptCount(1);
            entry.setSentAt(sentAt);
            emailLogRepository.save(entry);
        } catch (Exception e) {
            log.warn("Could not record EmailLog entry: {}", e.getMessage());
        }
    }
}
