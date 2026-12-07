package com.yashwanth.librarymanagement.modules.circulation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class RenewLimitExceededException extends BusinessException {
    public RenewLimitExceededException() {
        super("Renew limit exceeded");
    }
}
