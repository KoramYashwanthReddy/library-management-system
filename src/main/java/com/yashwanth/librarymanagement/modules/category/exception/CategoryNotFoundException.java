package com.yashwanth.librarymanagement.modules.category.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class CategoryNotFoundException extends ResourceNotFoundException {
    public CategoryNotFoundException() {
        super("Category was not found");
    }
}
