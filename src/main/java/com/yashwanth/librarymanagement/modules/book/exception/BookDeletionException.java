package com.yashwanth.librarymanagement.modules.book.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class BookDeletionException extends BusinessException {
    public BookDeletionException(String message) {
        super(message);
    }
}
