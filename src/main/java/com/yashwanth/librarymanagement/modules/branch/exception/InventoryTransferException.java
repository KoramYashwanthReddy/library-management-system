package com.yashwanth.librarymanagement.modules.branch.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InventoryTransferException extends BusinessException {
    public InventoryTransferException(String message) {
        super(message);
    }
}
