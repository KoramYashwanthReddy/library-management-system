package com.yashwanth.librarymanagement.modules.inventoryaudit.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidInventoryAuditException extends BusinessException {
    public InvalidInventoryAuditException(String message) {
        super(message);
    }
}
