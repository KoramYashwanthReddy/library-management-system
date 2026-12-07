package com.yashwanth.librarymanagement.modules.branch.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;
import java.util.UUID;

public class BranchNotFoundException extends ResourceNotFoundException {
    public BranchNotFoundException(UUID id) {
        super("Branch not found: " + id);
    }
}
