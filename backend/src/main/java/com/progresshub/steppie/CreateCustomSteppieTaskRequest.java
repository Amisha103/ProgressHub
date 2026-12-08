package com.progresshub.steppie;

import java.time.LocalDate;

public record CreateCustomSteppieTaskRequest(
        String title,
        String description,
        Integer estimatedMinutes,
        LocalDate scheduledDate
) {
}