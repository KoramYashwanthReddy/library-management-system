package com.yashwanth.librarymanagement.modules.monitoring.filter;

import static org.junit.jupiter.api.Assertions.assertNotNull;

import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class CorrelationIdFilterTests {
    @Test
    void generatesCorrelationAndRequestIdsWhenMissing() throws Exception {
        CorrelationIdFilter filter = new CorrelationIdFilter();
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = (request, servletResponse) -> {
        };

        filter.doFilter(new MockHttpServletRequest("GET", "/api/v1/monitoring/health"), response, chain);

        assertNotNull(response.getHeader(CorrelationIdFilter.CORRELATION_ID));
        assertNotNull(response.getHeader(CorrelationIdFilter.REQUEST_ID));
    }
}
