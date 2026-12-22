
package com.progresshub.analytics;

import com.progresshub.user.User;
import com.progresshub.user.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final RoadmapAnalyticsService roadmapAnalyticsService;
    private final UserRepository userRepository;

    public AnalyticsController(
            AnalyticsService analyticsService,
            RoadmapAnalyticsService roadmapAnalyticsService,
            UserRepository userRepository
    ) {
        this.analyticsService = analyticsService;
        this.roadmapAnalyticsService = roadmapAnalyticsService;
        this.userRepository = userRepository;
    }

    @GetMapping("/weekly")
    public WeeklyAnalyticsResponse getWeeklyAnalytics(
            Authentication authentication
    ) {
        return analyticsService.getWeeklyAnalytics(authentication.getName());
    }

    @GetMapping("/monthly")
    public MonthlyAnalyticsResponse getMonthlyAnalytics(
            Authentication authentication
    ) {
        return analyticsService.getMonthlyAnalytics(authentication.getName());
    }

    @GetMapping("/roadmaps")
    public java.util.List<RoadmapAnalyticsResponse> getRoadmapAnalytics(
            Authentication authentication
    ) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return roadmapAnalyticsService.getRoadmapAnalytics(user.getId());
    }
}
