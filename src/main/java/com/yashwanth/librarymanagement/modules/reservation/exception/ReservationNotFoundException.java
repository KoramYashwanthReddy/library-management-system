package com.yashwanth.librarymanagement.modules.reservation.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class ReservationNotFoundException extends ResourceNotFoundException {
    public ReservationNotFoundException() {
        super("Reservation not found");
    }
}
