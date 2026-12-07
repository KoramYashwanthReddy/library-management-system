package com.yashwanth.librarymanagement.modules.fine.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class PaymentNotFoundException extends ResourceNotFoundException {
    public PaymentNotFoundException() {
        super("Payment not found");
    }
}
