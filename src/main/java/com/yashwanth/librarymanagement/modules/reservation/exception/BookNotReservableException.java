package com.yashwanth.librarymanagement.modules.reservation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class BookNotReservableException extends BusinessException {
    public BookNotReservableException(String message) {
        super(message);
    }
}
