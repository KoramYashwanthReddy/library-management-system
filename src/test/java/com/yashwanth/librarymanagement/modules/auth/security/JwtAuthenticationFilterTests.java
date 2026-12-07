package com.yashwanth.librarymanagement.modules.auth.security;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.yashwanth.librarymanagement.common.constants.SecurityConstants;
import com.yashwanth.librarymanagement.modules.auth.exception.TokenExpiredException;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class JwtAuthenticationFilterTests {

    @Test
    void staleBearerTokenDoesNotStopPublicRequestFromContinuing() throws Exception {
        JwtService jwtService = mock(JwtService.class);
        CustomUserDetailsService userDetailsService = mock(CustomUserDetailsService.class);
        JwtAuthenticationFilter filter = new JwtAuthenticationFilter(jwtService, userDetailsService);
        FilterChain chain = mock(FilterChain.class);
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/v1/auth/login");
        MockHttpServletResponse response = new MockHttpServletResponse();
        request.addHeader(SecurityConstants.AUTHORIZATION_HEADER, SecurityConstants.BEARER_PREFIX + "expired.token");
        when(jwtService.extractUsername(anyString())).thenThrow(new TokenExpiredException("JWT has expired"));

        filter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
    }
}
