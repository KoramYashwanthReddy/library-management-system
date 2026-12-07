package com.yashwanth.librarymanagement.modules.digitallibrary.entity;

import com.yashwanth.librarymanagement.modules.member.entity.Member;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Getter
@Setter
@Builder
@Entity
@Table(name = "library_digital_borrows", indexes = {
        @Index(name = "idx_library_digital_borrows_member", columnList = "member_id"),
        @Index(name = "idx_library_digital_borrows_asset", columnList = "digital_asset_id"),
        @Index(name = "idx_library_digital_borrows_status", columnList = "status")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class DigitalBorrow {
    @Id private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "member_id", nullable = false) private Member member;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "digital_asset_id", nullable = false) private DigitalLibraryAsset digitalAsset;
    @Column(nullable = false) private Instant borrowDate;
    @Column(nullable = false) private Instant expiryDate;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30) private BorrowStatus status;
    @Column(nullable = false) private int downloadCount;
    private Instant lastAccessed;
    @PrePersist void prePersist() { id = id == null ? UUID.randomUUID() : id; borrowDate = borrowDate == null ? Instant.now() : borrowDate; status = status == null ? BorrowStatus.ACTIVE : status; }
}
