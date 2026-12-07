package com.yashwanth.librarymanagement.modules.iam.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class UserAlreadyActiveException extends BusinessException {
    public UserAlreadyActiveException() {
        super("User is already active");
    }
}
