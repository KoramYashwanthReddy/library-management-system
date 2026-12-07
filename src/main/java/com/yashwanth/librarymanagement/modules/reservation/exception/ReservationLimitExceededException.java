package com.yashwanth.librarymanagement.modules.reservation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class ReservationLimitExceededException extends BusinessException {
    public ReservationLimitExceededException() {
        super("Reservation limit exceeded");
    }
}
