package com.yashwanth.librarymanagement.modules.digitallibrary.entity;

import com.yashwanth.librarymanagement.modules.member.entity.Member;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Getter @Setter @Builder @Entity @Table(name = "library_digital_annotations")
@NoArgsConstructor(access = AccessLevel.PROTECTED) @AllArgsConstructor(access = AccessLevel.PRIVATE)
public class DigitalAnnotation {
    @Id private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "member_id", nullable = false) private Member member;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "digital_asset_id", nullable = false) private DigitalLibraryAsset digitalAsset;
    @Column(nullable = false) private int pageNumber;
    @Column(length = 2000) private String highlightText;
    @Column(length = 2000) private String annotation;
    @Column(length = 40) private String color;
    @Column(nullable = false, updatable = false) private Instant createdAt;
    @PrePersist void prePersist() { id = id == null ? UUID.randomUUID() : id; createdAt = createdAt == null ? Instant.now() : createdAt; }
}
