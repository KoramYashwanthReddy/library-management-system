package com.yashwanth.librarymanagement.modules.asset.util;

import java.text.Normalizer;
import java.util.Locale;
import java.util.UUID;
import lombok.experimental.UtilityClass;
import org.springframework.util.StringUtils;

@UtilityClass
public class FileNameUtil {
    public static String extension(String fileName) {
        String clean = StringUtils.cleanPath(fileName == null ? "" : fileName);
        int dot = clean.lastIndexOf('.');
        return dot < 0 ? "" : clean.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    public static String storedName(String extension) {
        return UUID.randomUUID() + (extension == null || extension.isBlank() ? "" : "." + extension.toLowerCase(Locale.ROOT));
    }

    public static String normalizeOriginal(String fileName) {
        String clean = StringUtils.cleanPath(fileName == null ? "asset" : fileName);
        clean = Normalizer.normalize(clean, Normalizer.Form.NFKC).replaceAll("[\\\\/:*?\"<>|]", "_");
        return clean.isBlank() ? "asset" : clean;
    }
}
