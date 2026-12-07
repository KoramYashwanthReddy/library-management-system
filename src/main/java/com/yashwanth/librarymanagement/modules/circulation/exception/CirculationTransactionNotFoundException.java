package com.yashwanth.librarymanagement.modules.circulation.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class CirculationTransactionNotFoundException extends ResourceNotFoundException {
    public CirculationTransactionNotFoundException() {
        super("Circulation transaction not found");
    }
}
