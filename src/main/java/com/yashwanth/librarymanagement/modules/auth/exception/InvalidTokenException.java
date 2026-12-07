package com.yashwanth.librarymanagement.modules.auth.exception;

public class InvalidTokenException extends AuthenticationException {
    public InvalidTokenException(String message) {
        super("INVALID_TOKEN", message);
    }
}
