package com.progresshub.steppie;

import com.progresshub.task.DailyTaskStatus;
import com.progresshub.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(
        name = "steppie_scheduled_tasks",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_steppie_scheduled_user_step",
                        columnNames = {"user_id", "step_id"}
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class SteppieScheduledTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "roadmap_id", nullable = false)
    private SteppieRoadmap roadmap;

    // Null for custom scheduled tasks; generated tasks still reference a step.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "step_id")
    private SteppieStep step;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "title", length = 300)
    private String title;

    @Column(name = "description", length = 2000)
    private String description;

    @Column(name = "estimated_minutes")
    private Integer estimatedMinutes;

    @Column(name = "scheduled_date", nullable = false)
    private LocalDate scheduledDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private DailyTaskStatus status = DailyTaskStatus.PENDING;

    @Column(name = "completed_at")
    private OffsetDateTime completedAt;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();

        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
        if (status == null) status = DailyTaskStatus.PENDING;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = OffsetDateTime.now();
    }
}