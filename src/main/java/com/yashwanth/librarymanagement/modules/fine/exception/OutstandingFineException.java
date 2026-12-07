package com.yashwanth.librarymanagement.modules.fine.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class OutstandingFineException extends BusinessException {
    public OutstandingFineException() {
        super("Outstanding fine exists");
    }
}
