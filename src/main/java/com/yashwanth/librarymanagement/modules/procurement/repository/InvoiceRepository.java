package com.yashwanth.librarymanagement.modules.procurement.repository;

import com.yashwanth.librarymanagement.modules.procurement.entity.Invoice;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {
    boolean existsByInvoiceNumber(String invoiceNumber);
}
