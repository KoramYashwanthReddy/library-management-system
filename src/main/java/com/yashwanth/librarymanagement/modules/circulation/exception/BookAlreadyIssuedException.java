package com.yashwanth.librarymanagement.modules.circulation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class BookAlreadyIssuedException extends BusinessException {
    public BookAlreadyIssuedException() {
        super("Book copy is already issued");
    }
}
