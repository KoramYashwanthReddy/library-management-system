package com.yashwanth.librarymanagement.modules.procurement.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidProcurementStateException extends BusinessException {
    public InvalidProcurementStateException(String message) {
        super(message);
    }
}
