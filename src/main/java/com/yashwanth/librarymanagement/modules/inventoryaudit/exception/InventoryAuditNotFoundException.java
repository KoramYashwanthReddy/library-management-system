package com.yashwanth.librarymanagement.modules.inventoryaudit.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class InventoryAuditNotFoundException extends ResourceNotFoundException {
    public InventoryAuditNotFoundException(String message) {
        super(message);
    }
}
