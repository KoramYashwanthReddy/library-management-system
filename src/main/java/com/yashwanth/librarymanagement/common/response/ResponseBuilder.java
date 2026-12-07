package com.yashwanth.librarymanagement.common.response;

import com.yashwanth.librarymanagement.common.constants.MessageConstants;
import com.yashwanth.librarymanagement.common.enums.ResponseStatus;
import java.time.Clock;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component("apiResponseBuilder")
@RequiredArgsConstructor
public class ResponseBuilder {

    private final Clock clock;

    public <T> ApiResponse<T> success(T data, String path) {
        return success(data, MessageConstants.SUCCESS, path);
    }

    public <T> ApiResponse<T> success(T data, String message, String path) {
        return ApiResponse.<T>builder()
                .timestamp(clock.instant())
                .status(ResponseStatus.SUCCESS)
                .message(message)
                .data(data)
                .path(path)
                .build();
    }

    public ApiResponse<Void> failure(String message, List<FieldErrorDetail> errors, String path) {
        return ApiResponse.<Void>builder()
                .timestamp(clock.instant())
                .status(ResponseStatus.FAILURE)
                .message(message)
                .errors(errors)
                .path(path)
                .build();
    }
}
