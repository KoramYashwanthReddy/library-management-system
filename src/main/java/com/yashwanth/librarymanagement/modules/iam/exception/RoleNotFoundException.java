package com.yashwanth.librarymanagement.modules.iam.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class RoleNotFoundException extends ResourceNotFoundException {
    public RoleNotFoundException() {
        super("Role was not found");
    }
}
