package com.yashwanth.librarymanagement.modules.disposal.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidDisposalException extends BusinessException {
    public InvalidDisposalException(String message) {
        super(message);
    }
}
