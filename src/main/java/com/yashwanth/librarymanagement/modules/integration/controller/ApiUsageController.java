package com.yashwanth.librarymanagement.modules.integration.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiStatisticsResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.PagedApiUsageResponse;
import com.yashwanth.librarymanagement.modules.integration.service.ApiUsageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1)
@Tag(name = "API Usage", description = "API platform usage monitoring and statistics")
@SecurityRequirement(name = "bearer-jwt")
public class ApiUsageController {
    private static final String VIEW = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','API_ADMIN')";

    private final ApiUsageService apiUsageService;
    private final ResponseBuilder responseBuilder;

    @GetMapping("/api-usage")
    @PreAuthorize(VIEW)
    @Operation(summary = "View API usage")
    public ApiResponse<PagedApiUsageResponse> usage(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size, HttpServletRequest servletRequest) {
        return responseBuilder.success(apiUsageService.usage(PageRequest.of(page, size)), servletRequest.getRequestURI());
    }

    @GetMapping("/api-statistics")
    @PreAuthorize(VIEW)
    @Operation(summary = "View API statistics")
    public ApiResponse<ApiStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(apiUsageService.statistics(), servletRequest.getRequestURI());
    }
}
