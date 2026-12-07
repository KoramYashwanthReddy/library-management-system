package com.yashwanth.librarymanagement.modules.procurement.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class ProcurementNotFoundException extends ResourceNotFoundException {
    public ProcurementNotFoundException(String message) {
        super(message);
    }
}
