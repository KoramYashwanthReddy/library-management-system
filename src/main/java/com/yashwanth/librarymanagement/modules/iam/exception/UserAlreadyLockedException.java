package com.yashwanth.librarymanagement.modules.iam.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class UserAlreadyLockedException extends BusinessException {
    public UserAlreadyLockedException() {
        super("User is already locked");
    }
}
