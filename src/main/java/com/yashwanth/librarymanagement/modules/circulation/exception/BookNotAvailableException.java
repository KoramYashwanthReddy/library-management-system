package com.yashwanth.librarymanagement.modules.circulation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class BookNotAvailableException extends BusinessException {
    public BookNotAvailableException() {
        super("Book copy is not available for issue");
    }
}
