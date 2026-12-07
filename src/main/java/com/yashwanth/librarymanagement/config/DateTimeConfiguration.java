package com.yashwanth.librarymanagement.config;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DateTimeConfiguration {

    @Bean
    public Clock applicationClock(ApplicationProperties properties) {
        return Clock.system(properties.timezone());
    }
}
