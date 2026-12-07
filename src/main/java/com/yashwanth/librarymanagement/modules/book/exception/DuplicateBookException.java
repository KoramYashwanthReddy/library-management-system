package com.yashwanth.librarymanagement.modules.book.exception;

import com.yashwanth.librarymanagement.common.exception.DuplicateResourceException;

public class DuplicateBookException extends DuplicateResourceException {
    public DuplicateBookException(String message) {
        super(message);
    }
}
