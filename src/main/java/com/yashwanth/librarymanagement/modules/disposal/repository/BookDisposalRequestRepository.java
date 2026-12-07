package com.yashwanth.librarymanagement.modules.disposal.repository;

import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalRequest;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface BookDisposalRequestRepository extends JpaRepository<BookDisposalRequest, UUID>, JpaSpecificationExecutor<BookDisposalRequest> {
    boolean existsByRequestNumberIgnoreCase(String requestNumber);
}
