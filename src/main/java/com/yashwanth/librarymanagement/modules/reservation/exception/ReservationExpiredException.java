package com.yashwanth.librarymanagement.modules.reservation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class ReservationExpiredException extends BusinessException {
    public ReservationExpiredException() {
        super("Reservation is expired");
    }
}
