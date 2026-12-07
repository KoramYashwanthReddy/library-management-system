package com.yashwanth.librarymanagement.modules.vendor.repository;

import com.yashwanth.librarymanagement.modules.vendor.entity.VendorPerformance;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VendorPerformanceRepository extends JpaRepository<VendorPerformance, UUID> {
    List<VendorPerformance> findByVendorIdOrderByLastEvaluationDateDesc(UUID vendorId);
}
