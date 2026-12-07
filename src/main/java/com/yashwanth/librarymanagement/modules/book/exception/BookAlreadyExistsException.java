package com.yashwanth.librarymanagement.modules.book.exception;

import com.yashwanth.librarymanagement.common.exception.DuplicateResourceException;

public class BookAlreadyExistsException extends DuplicateResourceException {
    public BookAlreadyExistsException(String message) {
        super(message);
    }
}
