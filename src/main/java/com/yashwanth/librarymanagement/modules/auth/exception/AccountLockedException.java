package com.yashwanth.librarymanagement.modules.auth.exception;

public class AccountLockedException extends AuthenticationException {
    public AccountLockedException(String message) {
        super("ACCOUNT_LOCKED", message);
    }
}
