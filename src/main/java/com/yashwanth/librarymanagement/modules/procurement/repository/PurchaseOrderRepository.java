package com.yashwanth.librarymanagement.modules.procurement.repository;

import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrder;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, UUID>, JpaSpecificationExecutor<PurchaseOrder> {
    boolean existsByOrderNumber(String orderNumber);

    boolean existsByPurchaseRequestId(UUID purchaseRequestId);

    Optional<PurchaseOrder> findByOrderNumber(String orderNumber);
}
