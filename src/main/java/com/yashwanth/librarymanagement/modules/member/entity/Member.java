package com.yashwanth.librarymanagement.modules.member.entity;

import com.yashwanth.librarymanagement.common.enums.Gender;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.math.BigDecimal;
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
        name = "library_members",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_library_members_membership_number", columnNames = "membership_number"),
                @UniqueConstraint(name = "uk_library_members_member_code", columnNames = "member_code"),
                @UniqueConstraint(name = "uk_library_members_email", columnNames = "email")
        },
        indexes = {
                @Index(name = "idx_library_members_full_name", columnList = "full_name"),
                @Index(name = "idx_library_members_phone", columnList = "phone_number"),
                @Index(name = "idx_library_members_department", columnList = "department"),
                @Index(name = "idx_library_members_course", columnList = "course"),
                @Index(name = "idx_library_members_status", columnList = "status"),
                @Index(name = "idx_library_members_type", columnList = "member_type"),
                @Index(name = "idx_library_members_home_branch", columnList = "home_branch_id"),
                @Index(name = "idx_library_members_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Member {
    @Id
    private UUID id;

    @Column(name = "membership_number", nullable = false, length = 80)
    private String membershipNumber;

    @Column(name = "member_code", nullable = false, length = 80)
    private String memberCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private AuthUser user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "home_branch_id")
    private LibraryBranch homeBranch;

    @Enumerated(EnumType.STRING)
    @Column(name = "member_type", nullable = false, length = 40)
    private MemberType memberType;

    @Column(nullable = false, length = 100)
    private String firstName;

    @Column(length = 100)
    private String middleName;

    @Column(nullable = false, length = 100)
    private String lastName;

    @Column(name = "full_name", nullable = false, length = 260)
    private String fullName;

    @Enumerated(EnumType.STRING)
    @Column(length = 40)
    private Gender gender;

    private LocalDate dateOfBirth;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(name = "phone_number", length = 30)
    private String phoneNumber;

    @Column(length = 30)
    private String alternatePhone;

    @Column(length = 255)
    private String address;

    @Column(length = 120)
    private String city;

    @Column(length = 120)
    private String state;

    @Column(length = 120)
    private String country;

    @Column(length = 30)
    private String postalCode;

    @Column(length = 120)
    private String department;

    @Column(length = 120)
    private String course;

    @Column(length = 40)
    private String yearSemester;

    @Column(length = 80)
    private String employeeId;

    @Column(length = 80)
    private String admissionNumber;

    @Column(nullable = false)
    private LocalDate membershipStartDate;

    @Column(nullable = false)
    private LocalDate membershipExpiryDate;

    @Column(nullable = false)
    private int maximumBorrowLimit;

    @Column(nullable = false)
    private int currentBorrowCount;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal outstandingFineAmount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private MembershipStatus status;

    @Column(length = 500)
    private String photoUrl;

    @Column(length = 1_500)
    private String remarks;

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
        memberType = memberType == null ? MemberType.STUDENT : memberType;
        status = status == null ? MembershipStatus.ACTIVE : status;
        outstandingFineAmount = outstandingFineAmount == null ? BigDecimal.ZERO : outstandingFineAmount;
        fullName = buildFullName();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
        fullName = buildFullName();
    }

    private String buildFullName() {
        String middle = middleName == null || middleName.isBlank() ? "" : " " + middleName.trim();
        return (firstName.trim() + middle + " " + lastName.trim()).replaceAll("\\s+", " ");
    }
}
