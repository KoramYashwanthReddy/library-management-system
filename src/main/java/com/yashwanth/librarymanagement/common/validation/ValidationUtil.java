package com.yashwanth.librarymanagement.common.validation;

import com.yashwanth.librarymanagement.common.exception.ValidationException;
import java.util.Objects;
import java.util.UUID;
import java.util.regex.Pattern;
import lombok.experimental.UtilityClass;

@UtilityClass
public class ValidationUtil {

    public static void requireNonNull(Object value, String fieldName) {
        if (Objects.isNull(value)) {
            throw new ValidationException(fieldName + ": " + ValidationMessages.REQUIRED);
        }
    }

    public static void requirePattern(String value, String regex, String message) {
        if (value == null || !Pattern.matches(regex, value)) {
            throw new ValidationException(message);
        }
    }

    public static UUID requireUuid(String value) {
        try {
            return UUID.fromString(value);
        } catch (RuntimeException exception) {
            throw new ValidationException(ValidationMessages.INVALID_UUID);
        }
    }
}
