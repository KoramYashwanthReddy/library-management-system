package com.yashwanth.librarymanagement.common.util;

import com.yashwanth.librarymanagement.common.exception.FileStorageException;
import java.nio.file.Path;
import lombok.experimental.UtilityClass;

@UtilityClass
public class FileUtil {
    public static String extension(String filename) {
        if (!StringUtil.hasText(filename) || !filename.contains(".")) {
            return "";
        }
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
    }

    public static Path safeResolve(Path root, String filename) {
        Path resolved = root.resolve(filename).normalize();
        if (!resolved.startsWith(root.normalize())) {
            throw new FileStorageException("Invalid file path");
        }
        return resolved;
    }
}
