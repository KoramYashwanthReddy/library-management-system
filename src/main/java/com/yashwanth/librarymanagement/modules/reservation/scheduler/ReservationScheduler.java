package com.yashwanth.librarymanagement.modules.reservation.scheduler;

import com.yashwanth.librarymanagement.modules.reservation.service.ReservationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReservationScheduler {
    private final ReservationService reservationService;

    @Scheduled(cron = "0 20 0 * * *")
    public void expireReservationsAndPromoteQueues() {
        int expired = reservationService.expireReservations("reservation-scheduler");
        int promoted = reservationService.promoteQueues("reservation-scheduler");
        log.info("Reservation expiry and queue promotion completed expired={} promoted={}", expired, promoted);
    }
}
