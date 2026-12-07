package com.yashwanth.librarymanagement.modules.administration.util;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import lombok.experimental.UtilityClass;

@UtilityClass
public class ConfigurationValueProtector {
    private static final String PREFIX = "{protected}";

    public static String protect(String value, boolean encrypted) {
        if (!encrypted || value == null || value.startsWith(PREFIX)) {
            return value;
        }
        return PREFIX + Base64.getEncoder().encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }

    public static String expose(String value, boolean encrypted) {
        if (!encrypted || value == null) {
            return value;
        }
        return "********";
    }
}
