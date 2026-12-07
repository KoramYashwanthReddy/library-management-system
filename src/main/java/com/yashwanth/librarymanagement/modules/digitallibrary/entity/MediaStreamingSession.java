package com.yashwanth.librarymanagement.modules.digitallibrary.entity;

import com.yashwanth.librarymanagement.modules.member.entity.Member;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Getter @Setter @Builder @Entity @Table(name = "library_media_streaming_sessions")
@NoArgsConstructor(access = AccessLevel.PROTECTED) @AllArgsConstructor(access = AccessLevel.PRIVATE)
public class MediaStreamingSession {
    @Id private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "member_id", nullable = false) private Member member;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "digital_asset_id", nullable = false) private DigitalLibraryAsset digitalAsset;
    @Column(nullable = false) private Instant startedAt;
    private Instant endedAt;
    @Column(length = 120) private String device;
    @Column(length = 40) private String streamQuality;
    @PrePersist void prePersist() { id = id == null ? UUID.randomUUID() : id; startedAt = startedAt == null ? Instant.now() : startedAt; }
}
