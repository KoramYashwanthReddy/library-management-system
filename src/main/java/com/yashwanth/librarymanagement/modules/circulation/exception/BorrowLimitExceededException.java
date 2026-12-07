package com.yashwanth.librarymanagement.modules.circulation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class BorrowLimitExceededException extends BusinessException {
    public BorrowLimitExceededException() {
        super("Member borrow limit exceeded");
    }
}
