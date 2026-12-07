package com.yashwanth.librarymanagement.modules.fine.repository;

import com.yashwanth.librarymanagement.modules.fine.entity.Fine;
import com.yashwanth.librarymanagement.modules.fine.entity.FineStatus;
import com.yashwanth.librarymanagement.modules.fine.entity.FineType;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface FineRepository extends JpaRepository<Fine, UUID>, JpaSpecificationExecutor<Fine> {
    boolean existsByFineNumberIgnoreCase(String fineNumber);

    List<Fine> findByMemberIdAndDeletedFalse(UUID memberId);

    long countByDeletedFalse();

    @Query("select coalesce(sum(f.paidAmount), 0) from Fine f where f.deleted = false")
    BigDecimal sumPaidAmount();

    @Query("select coalesce(sum(f.outstandingAmount), 0) from Fine f where f.deleted = false")
    BigDecimal sumOutstandingAmount();

    @Query("select coalesce(sum(f.waiverAmount), 0) from Fine f where f.deleted = false")
    BigDecimal sumWaiverAmount();

    @Query("select coalesce(sum(f.amount), 0) from Fine f where f.deleted = false and f.fineType = ?1")
    BigDecimal sumAmountByFineType(FineType fineType);

    @Query("select coalesce(sum(f.paidAmount), 0) from Fine f where f.deleted = false and f.paidDate = ?1")
    BigDecimal sumPaidAmountByPaidDate(LocalDate paidDate);

    @Query("select coalesce(sum(f.paidAmount), 0) from Fine f where f.deleted = false and f.paidDate between ?1 and ?2")
    BigDecimal sumPaidAmountByPaidDateBetween(LocalDate start, LocalDate end);

    long countByFineStatusAndDeletedFalse(FineStatus fineStatus);
}
