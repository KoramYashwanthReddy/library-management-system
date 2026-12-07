package com.yashwanth.librarymanagement.common.exception;

import org.springframework.http.HttpStatus;

public class DatabaseException extends ApplicationException {
    public DatabaseException(String message) {
        super(HttpStatus.INTERNAL_SERVER_ERROR, "DATABASE_ERROR", message);
    }
}
