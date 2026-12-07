package com.yashwanth.librarymanagement.modules.integration.versioning;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiVersion;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

@Component
public class ApiVersionResolver {
    public ApiVersion resolve(HttpServletRequest request) {
        String path = request.getRequestURI();
        if (path.startsWith("/api/v2/")) {
            return ApiVersion.V2;
        }
        if (path.startsWith("/api/v1/")) {
            return ApiVersion.V1;
        }
        return ApiVersion.FUTURE;
    }
}
