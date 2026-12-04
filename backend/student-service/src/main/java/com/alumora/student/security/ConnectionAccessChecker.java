package com.alumora.student.security;

import com.alumora.student.client.ConnectionClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * Backs the @PreAuthorize check that lets a connected alumnus view a
 * student's resume (Section 2: "alumni review student resumes") without
 * opening resume access to the whole platform. Referenced from
 * StudentProfileController as @connectionAccessChecker.
 */
@Component("connectionAccessChecker")
public class ConnectionAccessChecker {

    private static final Logger log = LoggerFactory.getLogger(ConnectionAccessChecker.class);

    private final ConnectionClient connectionClient;

    public ConnectionAccessChecker(ConnectionClient connectionClient) {
        this.connectionClient = connectionClient;
    }

    public boolean isConnectedViewer(Long targetUserId, String viewerIdRaw) {
        try {
            Long viewerId = Long.valueOf(viewerIdRaw);
            return connectionClient.areConnected(targetUserId, viewerId);
        } catch (Exception e) {
            // Fail closed: if Connection Service is unreachable, deny rather than throw a 500.
            log.warn("Could not verify connection between {} and {}: {}", targetUserId, viewerIdRaw, e.getMessage());
            return false;
        }
    }
}
