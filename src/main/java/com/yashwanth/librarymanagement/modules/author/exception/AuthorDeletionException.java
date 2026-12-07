package com.yashwanth.librarymanagement.modules.author.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class AuthorDeletionException extends BusinessException {
    public AuthorDeletionException(String message) {
        super(message);
    }
}
