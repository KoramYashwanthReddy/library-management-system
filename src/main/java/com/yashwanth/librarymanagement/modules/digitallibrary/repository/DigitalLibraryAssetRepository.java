package com.yashwanth.librarymanagement.modules.digitallibrary.repository;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.AssetType;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalLibraryAsset;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface DigitalLibraryAssetRepository extends JpaRepository<DigitalLibraryAsset, UUID>, JpaSpecificationExecutor<DigitalLibraryAsset> {
    boolean existsByAssetCodeIgnoreCase(String assetCode);
    long countByAssetType(AssetType assetType);

    @Query("select coalesce(sum(a.fileSize), 0) from DigitalLibraryAsset a")
    long sumFileSize();
}
