package com.yashwanth.librarymanagement.modules.fine.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class FineNotFoundException extends ResourceNotFoundException {
    public FineNotFoundException() {
        super("Fine not found");
    }
}
