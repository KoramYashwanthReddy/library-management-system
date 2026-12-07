package com.yashwanth.librarymanagement.modules.disposal.repository;

import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalMethod;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DisposalMethodRepository extends JpaRepository<DisposalMethod, UUID> {}
