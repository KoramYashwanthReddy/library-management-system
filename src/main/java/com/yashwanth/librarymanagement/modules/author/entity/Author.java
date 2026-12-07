package com.yashwanth.librarymanagement.modules.author.entity;

import com.yashwanth.librarymanagement.common.enums.Gender;
import com.yashwanth.librarymanagement.common.enums.Status;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.time.LocalDate;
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
@Table(
        name = "library_authors",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_authors_code", columnNames = "code"),
        indexes = {
                @Index(name = "idx_library_authors_full_name", columnList = "full_name"),
                @Index(name = "idx_library_authors_nationality", columnList = "nationality"),
                @Index(name = "idx_library_authors_status", columnList = "status"),
                @Index(name = "idx_library_authors_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Author {
    @Id
    private UUID id;

    @Column(nullable = false, length = 80)
    private String code;

    @Column(nullable = false, length = 100)
    private String firstName;

    @Column(length = 100)
    private String middleName;

    @Column(nullable = false, length = 100)
    private String lastName;

    @Column(nullable = false, length = 260)
    private String fullName;

    @Column(length = 160)
    private String penName;

    @Column(length = 4_000)
    private String biography;

    private LocalDate dateOfBirth;

    private LocalDate dateOfDeath;

    @Enumerated(EnumType.STRING)
    @Column(length = 40)
    private Gender gender;

    @Column(length = 100)
    private String nationality;

    @Column(length = 500)
    private String website;

    @Column(length = 254)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(length = 500)
    private String photoUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private Status status;

    @Column(nullable = false)
    private boolean deleted;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @Column(length = 100)
    private String createdBy;

    @Column(length = 100)
    private String updatedBy;

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
        status = status == null ? Status.ACTIVE : status;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
