package com.yashwanth.librarymanagement.modules.auth.exception;

import com.yashwanth.librarymanagement.common.exception.ApplicationException;
import org.springframework.http.HttpStatus;

public class AuthenticationException extends ApplicationException {
    public AuthenticationException(String errorCode, String message) {
        super(HttpStatus.UNAUTHORIZED, errorCode, message);
    }
}
