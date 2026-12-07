package com.yashwanth.librarymanagement.common.exception;

import org.springframework.http.HttpStatus;

public class BusinessException extends ApplicationException {
    public BusinessException(String message) {
        super(HttpStatus.UNPROCESSABLE_ENTITY, "BUSINESS_RULE_VIOLATION", message);
    }
}
