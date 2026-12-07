package com.yashwanth.librarymanagement.common.util;

import java.util.Locale;
import lombok.experimental.UtilityClass;

@UtilityClass
public class StringUtil {
    public static boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    public static String normalizeWhitespace(String value) {
        return hasText(value) ? value.trim().replaceAll("\\s+", " ") : value;
    }

    public static String toSlug(String value) {
        if (!hasText(value)) {
            return "";
        }
        return normalizeWhitespace(value).toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
    }
}
