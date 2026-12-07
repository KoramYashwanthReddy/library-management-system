package com.yashwanth.librarymanagement.modules.backup.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@Entity
@Table(name = "library_disaster_recovery_plans", indexes = {
        @Index(name = "idx_library_dr_plans_priority", columnList = "priority"),
        @Index(name = "idx_library_dr_plans_enabled", columnList = "enabled")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class DisasterRecoveryPlan {
    @Id
    private UUID id;

    @Column(name = "plan_name", nullable = false, length = 160)
    private String planName;

    @Column(length = 3_000)
    private String description;

    @Column(nullable = false)
    private int priority;

    @Column(name = "recovery_time_objective", nullable = false)
    private long recoveryTimeObjective;

    @Column(name = "recovery_point_objective", nullable = false)
    private long recoveryPointObjective;

    @Column(name = "last_tested")
    private Instant lastTested;

    @Column(nullable = false)
    private boolean enabled;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
    }
}
