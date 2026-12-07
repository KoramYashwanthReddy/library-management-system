package com.yashwanth.librarymanagement.modules.inventory.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class DuplicateBarcodeException extends BusinessException {
    public DuplicateBarcodeException() {
        super("Barcode already exists");
    }
}
