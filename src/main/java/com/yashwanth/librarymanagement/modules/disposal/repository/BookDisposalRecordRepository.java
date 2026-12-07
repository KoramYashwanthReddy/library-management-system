package com.yashwanth.librarymanagement.modules.disposal.repository;

import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalRecord;
import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalMethodType;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface BookDisposalRecordRepository extends JpaRepository<BookDisposalRecord, UUID> {
    boolean existsByBookCopyId(UUID bookCopyId);
    boolean existsByCertificateNumberIgnoreCase(String certificateNumber);
    long countByDisposalMethodMethodType(DisposalMethodType methodType);

    @Query("select count(r.id) from BookDisposalRecord r where r.request.id is not null")
    long totalDisposed();
}
