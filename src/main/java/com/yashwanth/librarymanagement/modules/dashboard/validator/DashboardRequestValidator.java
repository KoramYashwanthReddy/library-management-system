package com.yashwanth.librarymanagement.modules.dashboard.validator;

import com.yashwanth.librarymanagement.modules.dashboard.dto.request.DashboardFilterRequest;
import com.yashwanth.librarymanagement.modules.dashboard.exception.InvalidAnalyticsRequestException;
import java.time.temporal.ChronoUnit;
import org.springframework.stereotype.Component;

@Component
public class DashboardRequestValidator {
    private static final long MAX_RANGE_DAYS = 1_830;

    public void validate(DashboardFilterRequest request) {
        if (request.effectiveTo().isBefore(request.effectiveFrom())) {
            throw new InvalidAnalyticsRequestException("dateTo must be on or after dateFrom");
        }
        if (ChronoUnit.DAYS.between(request.effectiveFrom(), request.effectiveTo()) > MAX_RANGE_DAYS) {
            throw new InvalidAnalyticsRequestException("Analytics date range must not exceed five years");
        }
    }
}
