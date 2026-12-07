package com.yashwanth.librarymanagement.common.exception;

import org.springframework.http.HttpStatus;

public class FileStorageException extends ApplicationException {
    public FileStorageException(String message) {
        super(HttpStatus.INTERNAL_SERVER_ERROR, "FILE_STORAGE_ERROR", message);
    }
}
