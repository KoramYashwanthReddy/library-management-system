package com.yashwanth.librarymanagement.modules.vendor.repository;

import com.yashwanth.librarymanagement.modules.vendor.entity.ContractStatus;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorContract;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VendorContractRepository extends JpaRepository<VendorContract, UUID> {
    List<VendorContract> findByVendorId(UUID vendorId);
    boolean existsByContractNumberIgnoreCase(String contractNumber);

    @Query("""
            select count(c.id) > 0
            from VendorContract c
            where c.vendor.id = :vendorId
              and c.status <> com.yashwanth.librarymanagement.modules.vendor.entity.ContractStatus.TERMINATED
              and (:excludeId is null or c.id <> :excludeId)
              and c.startDate <= :endDate
              and c.endDate >= :startDate
            """)
    boolean overlaps(@Param("vendorId") UUID vendorId, @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate, @Param("excludeId") UUID excludeId);

    List<VendorContract> findByStatusAndEndDateBefore(ContractStatus status, LocalDate date);
}
