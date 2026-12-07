package com.yashwanth.librarymanagement.common.util;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yashwanth.librarymanagement.common.exception.InvalidRequestException;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class JsonUtil {

    private final ObjectMapper objectMapper;

    public String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException exception) {
            throw new InvalidRequestException("Unable to serialize JSON");
        }
    }

    public <T> T fromJson(String json, Class<T> targetType) {
        try {
            return objectMapper.readValue(json, targetType);
        } catch (JsonProcessingException exception) {
            throw new InvalidRequestException("Unable to deserialize JSON");
        }
    }
}
