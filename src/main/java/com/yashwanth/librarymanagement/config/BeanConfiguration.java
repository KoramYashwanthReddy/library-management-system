package com.yashwanth.librarymanagement.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yashwanth.librarymanagement.common.util.JsonUtil;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class BeanConfiguration {

    @Bean
    public JsonUtil jsonUtil(ObjectMapper objectMapper) {
        return new JsonUtil(objectMapper);
    }
}
