package com.yashwanth.librarymanagement.modules.monitoring.dto;

import java.time.Instant;

public record AlertResponse(String severity, String code, String message, Instant timestamp) {
}
