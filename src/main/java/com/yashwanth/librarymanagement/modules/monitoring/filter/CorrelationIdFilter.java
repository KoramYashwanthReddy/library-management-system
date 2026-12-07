package com.yashwanth.librarymanagement.modules.monitoring.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class CorrelationIdFilter extends OncePerRequestFilter {
    public static final String CORRELATION_ID = "X-Correlation-ID";
    public static final String REQUEST_ID = "X-Request-ID";

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String correlationId = valueOrGenerate(request.getHeader(CORRELATION_ID));
        String requestId = valueOrGenerate(request.getHeader(REQUEST_ID));
        MDC.put("correlationId", correlationId);
        MDC.put("requestId", requestId);
        MDC.put("traceId", correlationId);
        response.setHeader(CORRELATION_ID, correlationId);
        response.setHeader(REQUEST_ID, requestId);
        try {
            filterChain.doFilter(request, response);
        } finally {
            MDC.remove("correlationId");
            MDC.remove("requestId");
            MDC.remove("traceId");
        }
    }

    private String valueOrGenerate(String value) {
        return value == null || value.isBlank() ? UUID.randomUUID().toString() : value;
    }
}
