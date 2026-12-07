package com.yashwanth.librarymanagement.modules.branch.repository;

import com.yashwanth.librarymanagement.modules.branch.entity.InventoryTransfer;
import com.yashwanth.librarymanagement.modules.branch.entity.InventoryTransferStatus;
import java.util.Collection;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryTransferRepository extends JpaRepository<InventoryTransfer, UUID> {
    boolean existsByTransferNumberIgnoreCase(String transferNumber);

    boolean existsByBookCopyIdAndStatusIn(UUID bookCopyId, Collection<InventoryTransferStatus> statuses);

    Page<InventoryTransfer> findAllByOrderByRequestedAtDesc(Pageable pageable);
}
