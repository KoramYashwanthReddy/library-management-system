package com.yashwanth.librarymanagement.modules.member.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class DuplicateMemberException extends BusinessException {
    public DuplicateMemberException(String message) {
        super(message);
    }
}
