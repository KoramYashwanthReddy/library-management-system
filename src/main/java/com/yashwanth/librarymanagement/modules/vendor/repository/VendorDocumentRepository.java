package com.yashwanth.librarymanagement.modules.vendor.repository;

import com.yashwanth.librarymanagement.modules.vendor.entity.VendorDocument;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VendorDocumentRepository extends JpaRepository<VendorDocument, UUID> {
    List<VendorDocument> findByVendorId(UUID vendorId);
}
