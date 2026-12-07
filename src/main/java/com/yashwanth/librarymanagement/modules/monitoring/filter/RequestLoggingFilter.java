package com.yashwanth.librarymanagement.modules.monitoring.filter;

import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Slf4j
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
@RequiredArgsConstructor
public class RequestLoggingFilter extends OncePerRequestFilter {
    private final MeterRegistry meterRegistry;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        long started = System.nanoTime();
        try {
            filterChain.doFilter(request, response);
        } finally {
            long durationMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started);
            String method = request.getMethod();
            String uri = request.getRequestURI();
            String status = String.valueOf(response.getStatus());
            Timer.builder("library.api.request.duration").tag("method", method).tag("status", status)
                    .tag("uri", normalize(uri)).register(meterRegistry).record(durationMs, TimeUnit.MILLISECONDS);
            meterRegistry.counter("library.api.requests", "method", method, "status", status, "uri", normalize(uri)).increment();
            if (response.getStatus() >= 400) {
                meterRegistry.counter("library.api.errors", "method", method, "status", status).increment();
            }
            log.info("http_request method={} uri={} status={} durationMs={} ip={} correlationId={}", method, uri, status,
                    durationMs, request.getRemoteAddr(), MDC.get("correlationId"));
        }
    }

    private String normalize(String uri) {
        return uri == null ? "unknown" : uri.replaceAll("/[0-9a-fA-F-]{36}", "/{id}");
    }
}
