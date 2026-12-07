package com.yashwanth.librarymanagement.common.validation;

import lombok.experimental.UtilityClass;

@UtilityClass
public class ValidationMessages {
    public static final String REQUIRED = "Value is required";
    public static final String INVALID_EMAIL = "Email address is invalid";
    public static final String INVALID_UUID = "Identifier must be a valid UUID";
    public static final String INVALID_PAGE_SIZE = "Page size exceeds the configured maximum";
}
