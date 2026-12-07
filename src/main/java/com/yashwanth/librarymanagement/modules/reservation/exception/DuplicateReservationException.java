package com.yashwanth.librarymanagement.modules.reservation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class DuplicateReservationException extends BusinessException {
    public DuplicateReservationException() {
        super("Member already has an active reservation for this book");
    }
}
