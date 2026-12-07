package com.yashwanth.librarymanagement.modules.iam.exception;

import com.yashwanth.librarymanagement.common.exception.DuplicateResourceException;

public class DuplicatePermissionException extends DuplicateResourceException {
    public DuplicatePermissionException(String message) {
        super(message);
    }
}
