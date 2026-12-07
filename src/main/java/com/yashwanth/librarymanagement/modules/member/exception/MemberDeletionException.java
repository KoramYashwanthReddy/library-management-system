package com.yashwanth.librarymanagement.modules.member.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class MemberDeletionException extends BusinessException {
    public MemberDeletionException(String message) {
        super(message);
    }
}
