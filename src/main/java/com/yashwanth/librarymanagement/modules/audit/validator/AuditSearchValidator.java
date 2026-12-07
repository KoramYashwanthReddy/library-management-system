package com.yashwanth.librarymanagement.modules.audit.validator;

import com.yashwanth.librarymanagement.modules.audit.dto.request.AuditSearchRequest;
import com.yashwanth.librarymanagement.modules.audit.exception.InvalidAuditFilterException;
import java.time.temporal.ChronoUnit;
import org.springframework.stereotype.Component;

@Component
public class AuditSearchValidator {
    private static final long MAX_EXPORT_DAYS = 366;

    public void validate(AuditSearchRequest request) {
        if (request.from() != null && request.to() != null && request.to().isBefore(request.from())) {
            throw new InvalidAuditFilterException("Audit end date must be on or after start date");
        }
    }

    public void validateExport(AuditSearchRequest request) {
        validate(request);
        if (request.from() != null && request.to() != null
                && ChronoUnit.DAYS.between(request.from(), request.to()) > MAX_EXPORT_DAYS) {
            throw new InvalidAuditFilterException("Audit export range must not exceed 366 days");
        }
    }
}
