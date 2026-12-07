package com.yashwanth.librarymanagement.modules.integration.service;

import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiStatisticsResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.PagedApiUsageResponse;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface ApiUsageService {
    void log(UUID apiClientId, String endpoint, String method, int statusCode, long responseTime, long requestSize,
            long responseSize, String ipAddress);
    boolean allowed(UUID apiClientId);
    PagedApiUsageResponse usage(Pageable pageable);
    ApiStatisticsResponse statistics();
}
