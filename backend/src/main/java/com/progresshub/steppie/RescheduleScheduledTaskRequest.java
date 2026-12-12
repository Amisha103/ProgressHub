package com.progresshub.steppie;

import java.time.LocalDate;

public record RescheduleScheduledTaskRequest(
        LocalDate scheduledDate
) {}