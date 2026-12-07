package com.yashwanth.librarymanagement.common.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.yashwanth.librarymanagement.common.enums.ResponseStatus;
import java.time.Instant;
import java.util.List;
import lombok.Builder;

@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiResponse<T>(
        Instant timestamp,
        ResponseStatus status,
        String message,
        T data,
        List<FieldErrorDetail> errors,
        String path) {}
