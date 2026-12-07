package com.yashwanth.librarymanagement.modules.inventory.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class DuplicateInventoryNumberException extends BusinessException {
    public DuplicateInventoryNumberException() {
        super("Inventory number already exists");
    }
}
