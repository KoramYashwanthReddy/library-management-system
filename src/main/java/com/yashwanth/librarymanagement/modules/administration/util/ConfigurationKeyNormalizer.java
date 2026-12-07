package com.yashwanth.librarymanagement.modules.administration.util;

import lombok.experimental.UtilityClass;

@UtilityClass
public class ConfigurationKeyNormalizer {
    public static String normalize(String key) {
        return key == null ? null : key.trim().toLowerCase().replaceAll("[^a-z0-9_.-]", "_");
    }
}
