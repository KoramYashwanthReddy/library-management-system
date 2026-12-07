package com.yashwanth.librarymanagement.modules.report.specification;

import com.yashwanth.librarymanagement.modules.report.entity.ExportFormat;
import com.yashwanth.librarymanagement.modules.report.entity.GeneratedReport;
import com.yashwanth.librarymanagement.modules.report.entity.ReportType;
import java.time.Instant;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class ReportSpecifications {
    public static Specification<GeneratedReport> search(String query, String generatedBy, ReportType reportType,
            ExportFormat exportFormat, Instant generatedFrom, Instant generatedTo, Boolean includeDeleted) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.conjunction();
            if (!Boolean.TRUE.equals(includeDeleted)) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.isFalse(root.get("deleted")));
            }
            if (generatedBy != null && !generatedBy.isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("generatedBy")), generatedBy.toLowerCase()));
            }
            if (reportType != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("reportType"), reportType));
            }
            if (exportFormat != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("exportFormat"), exportFormat));
            }
            if (generatedFrom != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.greaterThanOrEqualTo(root.get("generatedTime"), generatedFrom));
            }
            if (generatedTo != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.lessThanOrEqualTo(root.get("generatedTime"), generatedTo));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("reportNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("reportName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("generatedBy")), pattern)));
            }
            return predicate;
        };
    }
}
