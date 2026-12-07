package com.yashwanth.librarymanagement.modules.monitoring.dto;

public record LogLevelResponse(String loggerName, String configuredLevel, String effectiveLevel) {
}
