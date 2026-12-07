package com.yashwanth.librarymanagement.modules.reservation.util;

import java.time.Year;
import java.util.UUID;
import lombok.experimental.UtilityClass;

@UtilityClass
public class ReservationNumberGenerator {
    public static String reservationNumber() {
        return "RSV-" + Year.now().getValue() + "-" + UUID.randomUUID().toString().replace("-", "")
                .substring(0, 12).toUpperCase();
    }
}
