package com.yashwanth.librarymanagement.modules.iam.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class UserAlreadyInactiveException extends BusinessException {
    public UserAlreadyInactiveException() {
        super("User is already inactive");
    }
}
