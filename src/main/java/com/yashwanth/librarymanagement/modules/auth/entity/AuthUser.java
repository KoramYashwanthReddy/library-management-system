package com.yashwanth.librarymanagement.modules.auth.entity;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import java.util.LinkedHashSet;
import java.util.Set;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.yashwanth.librarymanagement.common.enums.Gender;
import com.yashwanth.librarymanagement.modules.iam.entity.Role;

@Getter
@Setter
@Builder
@Entity
@Table(name = "auth_users")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class AuthUser {

    @Id
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Column(nullable = false, unique = true, length = 80)
    private String username;

    @Column(nullable = false, unique = true, length = 254)
    private String email;

    @Column(length = 50)
    private String employeeMemberId;

    @Column(length = 160)
    private String fullName;

    @Column(length = 30)
    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(length = 40)
    private Gender gender;

    @Column(length = 500)
    private String profilePictureUrl;

    @Column(length = 80)
    private String rollNumber;

    @Column(length = 120)
    private String department;

    @Column(length = 120)
    private String course;

    @Column(length = 20)
    private String academicYear;

    @Column(length = 20)
    private String semester;

    private LocalDate dateOfBirth;

    @Column(nullable = false, length = 255)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private AuthRole role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private UserStatus status;

    @Column(nullable = false)
    private boolean enabled;

    @Column(nullable = false)
    private boolean accountNonLocked;

    @Column(nullable = false)
    private boolean credentialsNonExpired;

    @Column(nullable = false)
    private boolean accountNonExpired;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
            name = "iam_user_roles",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "role_id"))
    @Builder.Default
    private Set<Role> roles = new LinkedHashSet<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "iam_user_branches",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "branch_id"))
    @Builder.Default
    private Set<LibraryBranch> branches = new LinkedHashSet<>();

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean passwordChangeRequired;

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean profileCompletionRequired;

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean emailVerified;

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean mfaEnabled;

    @Column(length = 500)
    private String rejectionReason;

    private Instant lastLogin;

    @Column(nullable = false)
    private int failedLoginAttempts;

    private Instant lockedAt;

    private Instant passwordChangedAt;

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
        role = role == null ? AuthRole.MEMBER : role;
        status = status == null ? UserStatus.PENDING_ACTIVATION : status;
        enabled = enabled || status == UserStatus.ACTIVE;
        accountNonLocked = accountNonLocked || lockedAt == null;
        credentialsNonExpired = !passwordChangeRequired;
        accountNonExpired = true;
        passwordChangedAt = passwordChangedAt == null ? now : passwordChangedAt;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
