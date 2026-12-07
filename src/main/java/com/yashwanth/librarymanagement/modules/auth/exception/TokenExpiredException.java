package com.yashwanth.librarymanagement.modules.auth.exception;

public class TokenExpiredException extends AuthenticationException {
    public TokenExpiredException(String message) {
        super("TOKEN_EXPIRED", message);
    }
}
