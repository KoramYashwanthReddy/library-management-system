package com.yashwanth.librarymanagement.modules.circulation.repository;

import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationTransaction;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface CirculationTransactionRepository extends JpaRepository<CirculationTransaction, UUID>,
        JpaSpecificationExecutor<CirculationTransaction> {
    boolean existsByTransactionNumberIgnoreCase(String transactionNumber);

    boolean existsByBookCopyIdAndTransactionStatusInAndDeletedFalse(UUID bookCopyId, Collection<CirculationStatus> statuses);

    boolean existsByMemberIdAndBookIdAndTransactionStatusInAndDeletedFalse(UUID memberId, UUID bookId,
            Collection<CirculationStatus> statuses);

    Optional<CirculationTransaction> findByTransactionNumberIgnoreCaseAndDeletedFalse(String transactionNumber);

    List<CirculationTransaction> findByMemberIdAndDeletedFalse(UUID memberId);

    List<CirculationTransaction> findByBookIdAndDeletedFalse(UUID bookId);

    long countByIssueDateAndDeletedFalse(LocalDate issueDate);

    long countByReturnDateAndDeletedFalse(LocalDate returnDate);

    long countByIssueDateBetweenAndDeletedFalse(LocalDate start, LocalDate end);

    long countByReturnDateBetweenAndDeletedFalse(LocalDate start, LocalDate end);

    long countByTransactionStatusInAndDeletedFalse(Collection<CirculationStatus> statuses);

    long countByDueDateBeforeAndTransactionStatusInAndDeletedFalse(LocalDate dueDate, Collection<CirculationStatus> statuses);
}
