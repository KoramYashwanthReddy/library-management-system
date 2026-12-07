package com.yashwanth.librarymanagement.modules.auth.exception;

import com.yashwanth.librarymanagement.common.exception.ApplicationException;
import org.springframework.http.HttpStatus;

public class PasswordPolicyException extends ApplicationException {
    public PasswordPolicyException(String message) {
        super(HttpStatus.BAD_REQUEST, "PASSWORD_POLICY_VIOLATION", message);
    }
}
