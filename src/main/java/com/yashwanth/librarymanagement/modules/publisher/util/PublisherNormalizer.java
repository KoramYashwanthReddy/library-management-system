package com.yashwanth.librarymanagement.modules.publisher.util;

import lombok.experimental.UtilityClass;

@UtilityClass
public class PublisherNormalizer {
    public static String normalizeCode(String code) {
        return code == null ? null : code.trim().toUpperCase();
    }

    public static String normalizeBlank(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
