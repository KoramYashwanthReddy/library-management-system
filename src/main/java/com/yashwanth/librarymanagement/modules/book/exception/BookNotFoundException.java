package com.yashwanth.librarymanagement.modules.book.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class BookNotFoundException extends ResourceNotFoundException {
    public BookNotFoundException() {
        super("Book was not found");
    }
}
