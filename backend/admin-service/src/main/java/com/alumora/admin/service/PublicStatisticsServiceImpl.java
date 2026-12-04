package com.alumora.admin.service;

import com.alumora.admin.client.AlumniInternalStatsClient;
import com.alumora.admin.client.AuthInternalStatsClient;
import com.alumora.admin.client.EventInternalStatsClient;
import com.alumora.admin.dto.PublicStatisticsResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PublicStatisticsServiceImpl implements PublicStatisticsService {

    private static final Logger log = LoggerFactory.getLogger(PublicStatisticsServiceImpl.class);

    private final AuthInternalStatsClient authClient;
    private final AlumniInternalStatsClient alumniClient;
    private final EventInternalStatsClient eventClient;
    private final String internalApiKey;

    public PublicStatisticsServiceImpl(AuthInternalStatsClient authClient,
                                       AlumniInternalStatsClient alumniClient,
                                       EventInternalStatsClient eventClient,
                                       @Value("${alumora.internal-api-key}") String internalApiKey) {
        this.authClient = authClient;
        this.alumniClient = alumniClient;
        this.eventClient = eventClient;
        this.internalApiKey = internalApiKey;
    }

    @Override
    public PublicStatisticsResponse getStatistics() {
        long activeStudents = 0L;
        long totalAlumni = 0L;
        List<Long> activeAlumniIds = List.of();

        try {
            AuthInternalStatsClient.AuthStatsView authStats = authClient.getStatistics(internalApiKey);
            if (authStats != null) {
                activeStudents = authStats.activeStudents();
                totalAlumni = authStats.totalAlumni();
                if (authStats.activeAlumniUserIds() != null) {
                    activeAlumniIds = authStats.activeAlumniUserIds();
                }
            }
        } catch (Exception e) {
            log.warn("Failed to retrieve auth statistics from auth-service: {}", e.getMessage());
        }

        long totalMentors = 0L;
        if (!activeAlumniIds.isEmpty()) {
            try {
                var mentorCountMap = alumniClient.countVerifiedMentors(internalApiKey, activeAlumniIds);
                if (mentorCountMap != null) {
                    totalMentors = mentorCountMap.getOrDefault("count", 0L);
                }
            } catch (Exception e) {
                log.warn("Failed to retrieve mentor count from alumni-service: {}", e.getMessage());
            }
        }

        long totalEvents = 0L;
        try {
            var eventCountMap = eventClient.countPublishedEvents(internalApiKey);
            if (eventCountMap != null) {
                totalEvents = eventCountMap.getOrDefault("count", 0L);
            }
        } catch (Exception e) {
            log.warn("Failed to retrieve event count from event-service: {}", e.getMessage());
        }

        return new PublicStatisticsResponse(
                totalAlumni,
                activeStudents,
                totalMentors,
                totalEvents
        );
    }
}
