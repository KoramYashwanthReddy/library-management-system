package com.yashwanth.librarymanagement.modules.category.exception;

import com.yashwanth.librarymanagement.common.exception.DuplicateResourceException;

public class CategoryAlreadyExistsException extends DuplicateResourceException {
    public CategoryAlreadyExistsException(String message) {
        super(message);
    }
}
