package com.yashwanth.librarymanagement.modules.publisher.exception;

import com.yashwanth.librarymanagement.common.exception.DuplicateResourceException;

public class DuplicatePublisherException extends DuplicateResourceException {
    public DuplicatePublisherException(String message) {
        super(message);
    }
}
