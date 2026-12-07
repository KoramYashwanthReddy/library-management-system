package com.yashwanth.librarymanagement.modules.backup.repository;

import com.yashwanth.librarymanagement.modules.backup.entity.DisasterRecoveryPlan;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DisasterRecoveryPlanRepository extends JpaRepository<DisasterRecoveryPlan, UUID> {
}
