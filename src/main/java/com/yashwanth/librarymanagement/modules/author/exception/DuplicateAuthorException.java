package com.yashwanth.librarymanagement.modules.author.exception;

import com.yashwanth.librarymanagement.common.exception.DuplicateResourceException;

public class DuplicateAuthorException extends DuplicateResourceException {
    public DuplicateAuthorException(String message) {
        super(message);
    }
}
