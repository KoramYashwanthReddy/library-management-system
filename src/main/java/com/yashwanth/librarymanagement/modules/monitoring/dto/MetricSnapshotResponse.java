package com.yashwanth.librarymanagement.modules.monitoring.dto;

import java.time.Instant;
import java.util.Map;

public record MetricSnapshotResponse(Instant timestamp, Map<String, Object> metrics) {
}
