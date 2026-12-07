package com.yashwanth.librarymanagement.modules.category.exception;

import com.yashwanth.librarymanagement.common.exception.DuplicateResourceException;

public class DuplicateCategoryException extends DuplicateResourceException {
    public DuplicateCategoryException(String message) {
        super(message);
    }
}
