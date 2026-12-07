package com.yashwanth.librarymanagement.modules.administration.validator;

import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationDataType;
import com.yashwanth.librarymanagement.modules.administration.exception.InvalidConfigurationException;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.regex.Pattern;
import java.util.regex.PatternSyntaxException;
import org.springframework.stereotype.Component;

@Component
public class SystemConfigurationValidator {
    private static final Pattern KEY_PATTERN = Pattern.compile("^[a-z0-9][a-z0-9_.-]{1,159}$");

    public void validateKey(String key) {
        if (key == null || !KEY_PATTERN.matcher(key).matches()) {
            throw new InvalidConfigurationException("Configuration key must contain 2-160 lowercase letters, digits, dot, dash or underscore");
        }
    }

    public void validateValue(String value, ConfigurationDataType dataType, String validationRule) {
        if (value == null || value.isBlank()) {
            throw new InvalidConfigurationException("Configuration value is required");
        }
        try {
            switch (dataType) {
                case INTEGER -> Integer.parseInt(value);
                case DECIMAL -> new BigDecimal(value);
                case BOOLEAN -> {
                    if (!"true".equalsIgnoreCase(value) && !"false".equalsIgnoreCase(value)) {
                        throw new IllegalArgumentException("Boolean values must be true or false");
                    }
                }
                case DATE -> LocalDate.parse(value);
                case TIME -> LocalTime.parse(value);
                case DURATION -> Duration.parse(value);
                case JSON -> validateJsonShape(value);
                case CSV, STRING -> {
                }
            }
        } catch (RuntimeException ex) {
            throw new InvalidConfigurationException("Configuration value does not match data type " + dataType);
        }
        if (validationRule != null && !validationRule.isBlank()) {
            validateRegex(value, validationRule);
        }
    }

    public void validateEditable(boolean editable, boolean existingEditable) {
        if (!existingEditable && editable) {
            throw new InvalidConfigurationException("Non-editable configurations cannot be made editable through this API");
        }
        if (!existingEditable) {
            throw new InvalidConfigurationException("Configuration is not editable");
        }
    }

    private void validateJsonShape(String value) {
        String trimmed = value.trim();
        if (!((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]")))) {
            throw new IllegalArgumentException("JSON values must be object or array shaped");
        }
    }

    private void validateRegex(String value, String validationRule) {
        try {
            if (!Pattern.compile(validationRule).matcher(value).matches()) {
                throw new InvalidConfigurationException("Configuration value does not match validation rule");
            }
        } catch (PatternSyntaxException ex) {
            throw new InvalidConfigurationException("Invalid configuration validation rule");
        }
    }
}
