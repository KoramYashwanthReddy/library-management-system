package com.yashwanth.librarymanagement.modules.digitallibrary.entity;

import com.yashwanth.librarymanagement.modules.member.entity.Member;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Getter @Setter @Builder @Entity
@Table(name = "library_reading_progress", uniqueConstraints = @UniqueConstraint(name = "uk_reading_progress_member_asset", columnNames = {"member_id","digital_asset_id"}))
@NoArgsConstructor(access = AccessLevel.PROTECTED) @AllArgsConstructor(access = AccessLevel.PRIVATE)
public class ReadingProgress {
    @Id private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "member_id", nullable = false) private Member member;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "digital_asset_id", nullable = false) private DigitalLibraryAsset digitalAsset;
    @Column(nullable = false) private int currentPage;
    @Column(nullable = false) private double percentageCompleted;
    @Column(nullable = false) private Instant lastReadAt;
    @Column(nullable = false) private long readingTime;
    @PrePersist void prePersist() { id = id == null ? UUID.randomUUID() : id; lastReadAt = lastReadAt == null ? Instant.now() : lastReadAt; }
    @PreUpdate void preUpdate() { lastReadAt = Instant.now(); }
}
