package com.yashwanth.librarymanagement.modules.fine.repository;

import com.yashwanth.librarymanagement.modules.fine.entity.Payment;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface PaymentRepository extends JpaRepository<Payment, UUID>, JpaSpecificationExecutor<Payment> {
    boolean existsByPaymentNumberIgnoreCase(String paymentNumber);

    boolean existsByReceiptNumberIgnoreCase(String receiptNumber);
}
