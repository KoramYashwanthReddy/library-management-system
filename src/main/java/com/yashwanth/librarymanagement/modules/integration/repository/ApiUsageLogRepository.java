package com.yashwanth.librarymanagement.modules.integration.repository;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiUsageLog;
import java.time.Instant;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ApiUsageLogRepository extends JpaRepository<ApiUsageLog, UUID> {
    long countByApiClientIdAndTimestampAfter(UUID apiClientId, Instant after);
    Page<ApiUsageLog> findAllByOrderByTimestampDesc(Pageable pageable);

    @Query("select coalesce(avg(u.responseTime), 0) from ApiUsageLog u")
    double averageResponseTime();

    long countByStatusCodeGreaterThanEqual(int statusCode);
    long countByStatusCode(int statusCode);

    @Query("select u.endpoint, count(u) from ApiUsageLog u group by u.endpoint order by count(u) desc")
    java.util.List<Object[]> topEndpoints(Pageable pageable);

    @Query("select u.apiClient.clientId, count(u) from ApiUsageLog u group by u.apiClient.clientId order by count(u) desc")
    java.util.List<Object[]> topClients(Pageable pageable);
}
