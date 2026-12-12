
package com.progresshub.user;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "password_hash")
    private String passwordHash;

    @Column(name = "email_verified_at")
    private OffsetDateTime emailVerifiedAt;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "avatar_url", length = 2048)
    private String avatarUrl;

    @Column(nullable = false, length = 100)
    private String timezone = "Asia/Kolkata";

    @Column(nullable = false, length = 20)
    private String locale = "en-IN";

    @Column(name = "week_starts_on", nullable = false)
    private Short weekStartsOn = (short) 1;

    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();

        if (timezone == null || timezone.isBlank()) {
            timezone = "Asia/Kolkata";
        }

        if (locale == null || locale.isBlank()) {
            locale = "en-IN";
        }

        if (weekStartsOn == null) {
            weekStartsOn = (short) 1;
        }

        if (status == null || status.isBlank()) {
            status = "ACTIVE";
        }

        if (createdAt == null) {
            createdAt = now;
        }

        if (updatedAt == null) {
            updatedAt = now;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = OffsetDateTime.now();
    }
}
