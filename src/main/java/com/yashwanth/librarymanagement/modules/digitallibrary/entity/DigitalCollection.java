package com.yashwanth.librarymanagement.modules.digitallibrary.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Getter @Setter @Builder @Entity @Table(name = "library_digital_collections")
@NoArgsConstructor(access = AccessLevel.PROTECTED) @AllArgsConstructor(access = AccessLevel.PRIVATE)
public class DigitalCollection {
    @Id private UUID id;
    @Column(nullable = false, length = 180) private String name;
    @Column(length = 2000) private String description;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 40) private Visibility visibility;
    @Column(nullable = false, length = 120) private String owner;
    @Column(nullable = false, updatable = false) private Instant createdAt;
    @PrePersist void prePersist() { id = id == null ? UUID.randomUUID() : id; createdAt = createdAt == null ? Instant.now() : createdAt; visibility = visibility == null ? Visibility.PRIVATE : visibility; }
}
