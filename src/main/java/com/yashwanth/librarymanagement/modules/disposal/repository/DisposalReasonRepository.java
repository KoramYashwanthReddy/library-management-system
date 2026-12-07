package com.yashwanth.librarymanagement.modules.disposal.repository;

import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalReason;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DisposalReasonRepository extends JpaRepository<DisposalReason, UUID> {}
