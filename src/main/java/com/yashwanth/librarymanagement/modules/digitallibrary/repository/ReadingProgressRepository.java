package com.yashwanth.librarymanagement.modules.digitallibrary.repository;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.ReadingProgress;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReadingProgressRepository extends JpaRepository<ReadingProgress, UUID> {
    Optional<ReadingProgress> findByMemberIdAndDigitalAssetId(UUID memberId, UUID digitalAssetId);
}
