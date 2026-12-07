package com.yashwanth.librarymanagement.modules.procurement.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class DuplicateProcurementException extends BusinessException {
    public DuplicateProcurementException(String message) {
        super(message);
    }
}
