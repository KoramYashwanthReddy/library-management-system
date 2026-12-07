package com.yashwanth.librarymanagement.modules.category.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class CategoryDeletionException extends BusinessException {
    public CategoryDeletionException(String message) {
        super(message);
    }
}
