package com.yashwanth.librarymanagement.modules.disposal.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class DisposalNotFoundException extends ResourceNotFoundException {
    public DisposalNotFoundException(String message) {
        super(message);
    }
}
