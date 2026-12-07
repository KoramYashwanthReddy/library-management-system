package com.yashwanth.librarymanagement.modules.digitallibrary.repository;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.BorrowStatus;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalBorrow;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DigitalBorrowRepository extends JpaRepository<DigitalBorrow, UUID> {
    long countByStatus(BorrowStatus status);
    long countByDigitalAssetIdAndStatus(UUID digitalAssetId, BorrowStatus status);
    Optional<DigitalBorrow> findFirstByMemberIdAndDigitalAssetIdAndStatus(UUID memberId, UUID digitalAssetId, BorrowStatus status);
}
