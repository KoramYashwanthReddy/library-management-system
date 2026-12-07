package com.yashwanth.librarymanagement.modules.backup.specification;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupJob;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupStatus;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupType;
import com.yashwanth.librarymanagement.modules.backup.entity.StorageProvider;
import jakarta.persistence.criteria.JoinType;
import java.time.Instant;
import org.springframework.data.jpa.domain.Specification;

public final class BackupJobSpecifications {
    private BackupJobSpecifications() {
    }

    public static Specification<BackupJob> search(String query, BackupType type, BackupStatus status, String createdBy,
            Instant from, Instant to, StorageProvider provider, Boolean encrypted) {
        return (root, cq, cb) -> {
            cq.distinct(true);
            var predicate = cb.conjunction();
            if (query != null && !query.isBlank()) {
                String like = "%" + query.toLowerCase() + "%";
                predicate = cb.and(predicate, cb.or(cb.like(cb.lower(root.get("backupNumber")), like),
                        cb.like(cb.lower(root.get("remarks")), like)));
            }
            if (type != null) {
                predicate = cb.and(predicate, cb.equal(root.get("backupType"), type));
            }
            if (status != null) {
                predicate = cb.and(predicate, cb.equal(root.get("status"), status));
            }
            if (createdBy != null && !createdBy.isBlank()) {
                predicate = cb.and(predicate, cb.equal(cb.lower(root.get("createdBy")), createdBy.toLowerCase()));
            }
            if (from != null) {
                predicate = cb.and(predicate, cb.greaterThanOrEqualTo(root.get("startedAt"), from));
            }
            if (to != null) {
                predicate = cb.and(predicate, cb.lessThanOrEqualTo(root.get("startedAt"), to));
            }
            if (encrypted != null) {
                predicate = cb.and(predicate, cb.equal(root.get("encrypted"), encrypted));
            }
            if (provider != null) {
                var files = root.join("files", JoinType.LEFT);
                predicate = cb.and(predicate, cb.equal(files.get("storageProvider"), provider));
            }
            return predicate;
        };
    }
}
