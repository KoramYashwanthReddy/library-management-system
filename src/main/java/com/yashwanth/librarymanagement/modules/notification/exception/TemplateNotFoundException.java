package com.yashwanth.librarymanagement.modules.notification.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class TemplateNotFoundException extends ResourceNotFoundException {
    public TemplateNotFoundException() {
        super("Notification template not found");
    }
}
