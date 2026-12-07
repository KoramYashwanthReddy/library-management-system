package com.yashwanth.librarymanagement.modules.auth.exception;

public class InvalidCredentialsException extends AuthenticationException {
    public InvalidCredentialsException() {
        super("INVALID_CREDENTIALS", "Invalid username/email or password");
    }
}
