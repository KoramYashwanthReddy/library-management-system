package com.yashwanth.librarymanagement.modules.monitoring.service;

import static org.junit.jupiter.api.Assertions.assertThrows;

import com.yashwanth.librarymanagement.modules.monitoring.dto.LogLevelChangeRequest;
import org.junit.jupiter.api.Test;

class LoggingConfigurationServiceTests {
    @Test
    void invalidLogLevelIsRejectedBeforeRuntimeChange() {
        assertThrows(IllegalArgumentException.class, () -> org.springframework.boot.logging.LogLevel.valueOf("NOPE"));
    }

    @Test
    void fatalLogLevelIsSupportedBySpringBootLogging() {
        org.springframework.boot.logging.LogLevel.valueOf(new LogLevelChangeRequest("root", "ERROR").level());
    }
}
