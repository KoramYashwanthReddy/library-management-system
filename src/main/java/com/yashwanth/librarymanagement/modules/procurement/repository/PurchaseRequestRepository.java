package com.yashwanth.librarymanagement.modules.procurement.repository;

import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequest;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PurchaseRequestRepository extends JpaRepository<PurchaseRequest, UUID>, JpaSpecificationExecutor<PurchaseRequest> {
    boolean existsByRequestNumber(String requestNumber);

    Optional<PurchaseRequest> findByRequestNumber(String requestNumber);

    @Query("""
            select count(pr.id) > 0
            from PurchaseRequest pr join pr.items item
            where pr.branch.id = :branchId
              and pr.status in (com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestStatus.DRAFT,
                                com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestStatus.SUBMITTED,
                                com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestStatus.APPROVED)
              and ((:isbn is not null and lower(item.isbn) = lower(:isbn))
                   or (:isbn is null and lower(item.bookTitle) = lower(:bookTitle)))
            """)
    boolean existsOpenDuplicate(@Param("branchId") UUID branchId, @Param("isbn") String isbn,
            @Param("bookTitle") String bookTitle);
}
