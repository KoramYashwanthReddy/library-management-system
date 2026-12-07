package com.yashwanth.librarymanagement.modules.branch.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class BranchDeletionException extends BusinessException {
    public BranchDeletionException(String message) {
        super(message);
    }
}
