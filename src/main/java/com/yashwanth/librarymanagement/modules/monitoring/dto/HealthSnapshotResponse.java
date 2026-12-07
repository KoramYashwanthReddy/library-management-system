package com.yashwanth.librarymanagement.modules.monitoring.dto;

import java.time.Instant;
import java.util.Map;

public record HealthSnapshotResponse(String status, Instant timestamp, Map<String, Object> components) {
}
