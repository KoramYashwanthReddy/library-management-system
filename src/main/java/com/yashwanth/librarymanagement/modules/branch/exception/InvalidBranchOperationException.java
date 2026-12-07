package com.yashwanth.librarymanagement.modules.branch.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidBranchOperationException extends BusinessException {
    public InvalidBranchOperationException(String message) {
        super(message);
    }
}
