package com.yashwanth.librarymanagement.modules.digitallibrary.entity;

import com.yashwanth.librarymanagement.modules.member.entity.Member;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Getter @Setter @Builder @Entity @Table(name = "library_digital_bookmarks")
@NoArgsConstructor(access = AccessLevel.PROTECTED) @AllArgsConstructor(access = AccessLevel.PRIVATE)
public class DigitalBookmark {
    @Id private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "member_id", nullable = false) private Member member;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "digital_asset_id", nullable = false) private DigitalLibraryAsset digitalAsset;
    @Column(nullable = false) private int pageNumber;
    @Column(length = 180) private String chapter;
    @Column(length = 1000) private String note;
    @Column(nullable = false, updatable = false) private Instant createdAt;
    @PrePersist void prePersist() { id = id == null ? UUID.randomUUID() : id; createdAt = createdAt == null ? Instant.now() : createdAt; }
}
