package com.yashwanth.librarymanagement.modules.procurement.repository;

import com.yashwanth.librarymanagement.modules.procurement.entity.GoodsReceipt;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GoodsReceiptRepository extends JpaRepository<GoodsReceipt, UUID> {
    boolean existsByReceiptNumber(String receiptNumber);
}
