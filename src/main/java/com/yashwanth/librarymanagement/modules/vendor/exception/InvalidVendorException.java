package com.yashwanth.librarymanagement.modules.vendor.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidVendorException extends BusinessException {
    public InvalidVendorException(String message) {
        super(message);
    }
}
