package com.yashwanth.librarymanagement.modules.inventory.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidInventoryStatusException extends BusinessException {
    public InvalidInventoryStatusException(String message) {
        super(message);
    }
}
