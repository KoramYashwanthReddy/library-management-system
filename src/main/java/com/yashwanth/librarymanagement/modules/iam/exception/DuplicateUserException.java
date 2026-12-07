package com.yashwanth.librarymanagement.modules.iam.exception;

import com.yashwanth.librarymanagement.common.exception.DuplicateResourceException;

public class DuplicateUserException extends DuplicateResourceException {
    public DuplicateUserException(String message) {
        super(message);
    }
}
