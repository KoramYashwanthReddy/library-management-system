package com.yashwanth.librarymanagement.modules.administration.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;
import java.util.UUID;

public class ConfigurationNotFoundException extends BusinessException {
    public ConfigurationNotFoundException(UUID id) {
        super("Configuration not found: " + id);
    }

    public ConfigurationNotFoundException(String key) {
        super("Configuration not found: " + key);
    }
}
