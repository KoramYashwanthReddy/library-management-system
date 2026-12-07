package com.yashwanth.librarymanagement.modules.iam.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class IamPolicyViolationException extends BusinessException {
    public IamPolicyViolationException(String message) {
        super(message);
    }
}
