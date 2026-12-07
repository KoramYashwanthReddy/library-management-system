package com.yashwanth.librarymanagement.modules.member.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidMembershipException extends BusinessException {
    public InvalidMembershipException(String message) {
        super(message);
    }
}
