package com.yashwanth.librarymanagement.modules.category.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidCategoryHierarchyException extends BusinessException {
    public InvalidCategoryHierarchyException(String message) {
        super(message);
    }
}
