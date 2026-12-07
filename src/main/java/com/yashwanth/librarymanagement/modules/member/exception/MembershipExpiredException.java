package com.yashwanth.librarymanagement.modules.member.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class MembershipExpiredException extends BusinessException {
    public MembershipExpiredException() {
        super("Membership is expired");
    }
}
