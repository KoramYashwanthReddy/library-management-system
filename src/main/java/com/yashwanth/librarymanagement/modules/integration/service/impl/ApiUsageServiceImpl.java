package com.yashwanth.librarymanagement.modules.integration.service.impl;

import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiStatisticsResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.PagedApiUsageResponse;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiClient;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiUsageLog;
import com.yashwanth.librarymanagement.modules.integration.exception.ApiClientNotFoundException;
import com.yashwanth.librarymanagement.modules.integration.mapper.IntegrationMapper;
import com.yashwanth.librarymanagement.modules.integration.repository.ApiClientRepository;
import com.yashwanth.librarymanagement.modules.integration.repository.ApiRateLimitRepository;
import com.yashwanth.librarymanagement.modules.integration.repository.ApiUsageLogRepository;
import com.yashwanth.librarymanagement.modules.integration.service.ApiUsageService;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ApiUsageServiceImpl implements ApiUsageService {
    private final ApiUsageLogRepository usageRepository;
    private final ApiClientRepository clientRepository;
    private final ApiRateLimitRepository rateLimitRepository;
    private final IntegrationMapper mapper;

    @Override
    public void log(UUID apiClientId, String endpoint, String method, int statusCode, long responseTime, long requestSize,
            long responseSize, String ipAddress) {
        ApiClient client = clientRepository.findById(apiClientId).orElseThrow(() -> new ApiClientNotFoundException("API client not found"));
        usageRepository.save(ApiUsageLog.builder().apiClient(client).endpoint(endpoint).httpMethod(method).statusCode(statusCode)
                .responseTime(responseTime).requestSize(requestSize).responseSize(responseSize).ipAddress(ipAddress).build());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean allowed(UUID apiClientId) {
        var limit = rateLimitRepository.findByApiClientId(apiClientId).orElse(null);
        if (limit == null || !limit.isEnabled()) {
            return true;
        }
        Instant now = Instant.now();
        return usageRepository.countByApiClientIdAndTimestampAfter(apiClientId, now.minus(1, ChronoUnit.MINUTES)) < limit.getRequestsPerMinute()
                && usageRepository.countByApiClientIdAndTimestampAfter(apiClientId, now.minus(1, ChronoUnit.HOURS)) < limit.getRequestsPerHour()
                && usageRepository.countByApiClientIdAndTimestampAfter(apiClientId, now.minus(1, ChronoUnit.DAYS)) < limit.getRequestsPerDay();
    }

    @Override
    @Transactional(readOnly = true)
    public PagedApiUsageResponse usage(Pageable pageable) {
        var page = usageRepository.findAllByOrderByTimestampDesc(pageable);
        return new PagedApiUsageResponse(page.getContent().stream().map(mapper::toResponse).toList(), page.getNumber(),
                page.getSize(), page.getTotalElements(), page.getTotalPages(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public ApiStatisticsResponse statistics() {
        return new ApiStatisticsResponse(usageRepository.count(), usageRepository.averageResponseTime(),
                usageRepository.countByStatusCodeGreaterThanEqual(400), usageRepository.countByStatusCode(429),
                usageRepository.topEndpoints(PageRequest.of(0, 10)).stream().map(this::metric).toList(),
                usageRepository.topClients(PageRequest.of(0, 10)).stream().map(this::metric).toList());
    }

    private ApiStatisticsResponse.Metric metric(Object[] row) {
        return new ApiStatisticsResponse.Metric(String.valueOf(row[0]), ((Number) row[1]).longValue());
    }
}
