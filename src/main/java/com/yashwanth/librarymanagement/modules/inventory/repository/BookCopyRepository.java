package com.yashwanth.librarymanagement.modules.inventory.repository;

import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface BookCopyRepository extends JpaRepository<BookCopy, UUID>, JpaSpecificationExecutor<BookCopy> {
    boolean existsByBarcodeIgnoreCase(String barcode);

    boolean existsByInventoryNumberIgnoreCase(String inventoryNumber);

    boolean existsByRfidTagIgnoreCaseAndRfidTagIsNotNull(String rfidTag);

    Optional<BookCopy> findByBarcodeIgnoreCaseAndDeletedFalse(String barcode);

    Optional<BookCopy> findFirstByBookIdAndStatusAndDeletedFalseOrderByCreatedAtAsc(UUID bookId, InventoryStatus status);

    List<BookCopy> findByBookIdAndDeletedFalse(UUID bookId);

    List<BookCopy> findByBranchIdAndDeletedFalse(UUID branchId);

    long countByDeletedFalse();

    long countByStatusAndDeletedFalse(InventoryStatus status);

    long countByBranchIdAndDeletedFalse(UUID branchId);
}
