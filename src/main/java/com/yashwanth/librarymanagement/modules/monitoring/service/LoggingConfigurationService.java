package com.yashwanth.librarymanagement.modules.monitoring.service;

import com.yashwanth.librarymanagement.modules.monitoring.dto.LogLevelChangeRequest;
import com.yashwanth.librarymanagement.modules.monitoring.dto.LogLevelResponse;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.logging.LogLevel;
import org.springframework.boot.logging.LoggingSystem;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LoggingConfigurationService {
    private final LoggingSystem loggingSystem;

    public LogLevelResponse change(LogLevelChangeRequest request) {
        LogLevel level = LogLevel.valueOf(request.level().toUpperCase());
        loggingSystem.setLogLevel(request.loggerName(), level);
        var config = loggingSystem.getLoggerConfiguration(request.loggerName());
        return new LogLevelResponse(request.loggerName(), config == null ? level.name() : String.valueOf(config.getConfiguredLevel()),
                config == null ? level.name() : String.valueOf(config.getEffectiveLevel()));
    }

    public List<LogLevelResponse> levels() {
        return loggingSystem.getLoggerConfigurations().stream()
                .map(config -> new LogLevelResponse(config.getName(), String.valueOf(config.getConfiguredLevel()),
                        String.valueOf(config.getEffectiveLevel())))
                .toList();
    }
}
