package com.yashwanth.librarymanagement.modules.digitallibrary.repository;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalAssetVersion;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DigitalAssetVersionRepository extends JpaRepository<DigitalAssetVersion, UUID> {
    List<DigitalAssetVersion> findByDigitalAssetIdOrderByVersionNumberDesc(UUID digitalAssetId);
}
