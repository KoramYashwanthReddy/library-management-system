package com.yashwanth.librarymanagement.modules.circulation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class OutstandingFineException extends BusinessException {
    public OutstandingFineException() {
        super("Member has outstanding fines");
    }
}
