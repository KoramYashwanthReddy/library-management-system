package com.yashwanth.librarymanagement.modules.inventory.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class BookCopyNotFoundException extends ResourceNotFoundException {
    public BookCopyNotFoundException() {
        super("Book copy not found");
    }
}
