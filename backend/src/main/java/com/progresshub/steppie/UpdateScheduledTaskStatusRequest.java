package com.progresshub.steppie;

import com.progresshub.task.DailyTaskStatus;

public record UpdateScheduledTaskStatusRequest(
        DailyTaskStatus status
) {}