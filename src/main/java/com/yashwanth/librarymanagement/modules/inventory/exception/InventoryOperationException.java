package com.yashwanth.librarymanagement.modules.inventory.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InventoryOperationException extends BusinessException {
    public InventoryOperationException(String message) {
        super(message);
    }
}
