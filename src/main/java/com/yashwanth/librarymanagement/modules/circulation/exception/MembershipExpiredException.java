package com.yashwanth.librarymanagement.modules.circulation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class MembershipExpiredException extends BusinessException {
    public MembershipExpiredException() {
        super("Member membership is expired");
    }
}
