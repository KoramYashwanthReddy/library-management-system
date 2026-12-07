package com.yashwanth.librarymanagement.modules.procurement.repository;

import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrderItem;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PurchaseOrderItemRepository extends JpaRepository<PurchaseOrderItem, UUID> {}
