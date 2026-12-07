package com.yashwanth.librarymanagement.modules.iam.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class UserNotFoundException extends ResourceNotFoundException {
    public UserNotFoundException() {
        super("User was not found");
    }
}
