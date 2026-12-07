package com.progresshub.steppie;

import java.time.LocalDate;

public record UpdateCustomSteppieTaskRequest(
        String title,
        String description,
        Integer estimatedMinutes,
        LocalDate scheduledDate
) {}