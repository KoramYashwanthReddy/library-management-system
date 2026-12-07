package com.yashwanth.librarymanagement.modules.vendor.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class VendorNotFoundException extends ResourceNotFoundException {
    public VendorNotFoundException(String message) {
        super(message);
    }
}
