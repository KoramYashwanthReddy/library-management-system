package com.yashwanth.librarymanagement.modules.vendor.repository;

import com.yashwanth.librarymanagement.modules.vendor.entity.VendorContact;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VendorContactRepository extends JpaRepository<VendorContact, UUID> {
    List<VendorContact> findByVendorId(UUID vendorId);
}
