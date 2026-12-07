package com.yashwanth.librarymanagement.modules.branch.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class DuplicateBranchCodeException extends BusinessException {
    public DuplicateBranchCodeException(String code) {
        super("Branch code already exists: " + code);
    }
}
