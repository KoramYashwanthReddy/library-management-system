package com.yashwanth.librarymanagement.modules.vendor.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class DuplicateVendorException extends BusinessException {
    public DuplicateVendorException(String message) {
        super(message);
    }
}
