package com.yashwanth.librarymanagement.modules.vendor.repository;

import com.yashwanth.librarymanagement.modules.vendor.entity.Vendor;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorStatus;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface VendorRepository extends JpaRepository<Vendor, UUID>, JpaSpecificationExecutor<Vendor> {
    boolean existsByVendorCodeIgnoreCase(String vendorCode);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByGstNumberIgnoreCase(String gstNumber);
    boolean existsByPanNumberIgnoreCase(String panNumber);
    long countByStatus(VendorStatus status);
}
