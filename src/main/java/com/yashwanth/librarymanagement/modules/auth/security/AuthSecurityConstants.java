package com.yashwanth.librarymanagement.modules.auth.security;

import lombok.experimental.UtilityClass;

@UtilityClass
public class AuthSecurityConstants {
    public static final String TOKEN_TYPE = "Bearer";
    public static final String ACCESS_TOKEN_CLAIM_TYPE = "access";
    public static final String ROLE_CLAIM = "role";
    public static final String USER_ID_CLAIM = "uid";
    public static final String TOKEN_TYPE_CLAIM = "typ";
}
