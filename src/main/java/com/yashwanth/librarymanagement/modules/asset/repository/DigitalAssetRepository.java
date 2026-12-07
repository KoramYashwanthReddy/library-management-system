package com.yashwanth.librarymanagement.modules.asset.repository;

import com.yashwanth.librarymanagement.modules.asset.entity.DigitalAsset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface DigitalAssetRepository extends JpaRepository<DigitalAsset, UUID>, JpaSpecificationExecutor<DigitalAsset> {
    boolean existsByAssetNumberIgnoreCase(String assetNumber);

    Optional<DigitalAsset> findByChecksumAndDeletedFalse(String checksum);

    List<DigitalAsset> findByChecksumOrderByVersionDesc(String checksum);

    @Query("select coalesce(sum(a.fileSize), 0) from DigitalAsset a where a.deleted = false")
    long totalStorageUsed();

    @Query("select coalesce(sum(a.downloadCount), 0) from DigitalAsset a where a.deleted = false")
    long totalDownloads();

    @Query("select a.assetCategory, count(a.id) from DigitalAsset a where a.deleted = false group by a.assetCategory")
    List<Object[]> assetsByCategory();

    @Query("select a.assetType, count(a.id) from DigitalAsset a where a.deleted = false group by a.assetType")
    List<Object[]> assetsByType();

    List<DigitalAsset> findByDeletedFalseOrderByDownloadCountDesc(Pageable pageable);

    List<DigitalAsset> findByDeletedFalseOrderByFileSizeDesc(Pageable pageable);
}
