package com.yashwanth.librarymanagement.modules.author.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class AuthorNotFoundException extends ResourceNotFoundException {
    public AuthorNotFoundException() {
        super("Author was not found");
    }
}
