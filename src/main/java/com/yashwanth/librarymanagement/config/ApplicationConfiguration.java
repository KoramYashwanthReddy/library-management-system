package com.yashwanth.librarymanagement.config;

import jakarta.annotation.PostConstruct;
import java.util.TimeZone;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;

@Configuration
@RequiredArgsConstructor
public class ApplicationConfiguration {

    private final ApplicationProperties properties;

    @PostConstruct
    void configureApplicationDefaults() {
        TimeZone.setDefault(TimeZone.getTimeZone(properties.timezone()));
    }
}
