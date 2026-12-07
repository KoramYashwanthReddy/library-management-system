package com.yashwanth.librarymanagement.modules.member.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class MembershipBlockedException extends BusinessException {
    public MembershipBlockedException() {
        super("Membership is blocked");
    }
}
