package com.yashwanth.librarymanagement.modules.iam.exception;

import com.yashwanth.librarymanagement.common.exception.DuplicateResourceException;

public class DuplicateRoleException extends DuplicateResourceException {
    public DuplicateRoleException(String message) {
        super(message);
    }
}
