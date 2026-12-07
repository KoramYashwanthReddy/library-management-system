package com.yashwanth.librarymanagement.modules.audit.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;
import java.util.UUID;

public class AuditLogNotFoundException extends BusinessException {
    public AuditLogNotFoundException(UUID id) {
        super("Audit log not found: " + id);
    }
}
