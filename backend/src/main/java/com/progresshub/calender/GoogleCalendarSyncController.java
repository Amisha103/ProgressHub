package com.progresshub.calender;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class GoogleCalendarSyncController {

    private final GoogleCalendarSyncService syncService;

    public GoogleCalendarSyncController(GoogleCalendarSyncService syncService) {
        this.syncService = syncService;
    }

    @PostMapping("/api/calendar/sync")
    public Map<String, Integer> sync(Authentication authentication) {
        return Map.of("synced", syncService.sync(authentication.getName()));
    }
}
