package com.yashwanth.librarymanagement.modules.publisher.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class PublisherNotFoundException extends ResourceNotFoundException {
    public PublisherNotFoundException() {
        super("Publisher was not found");
    }
}
