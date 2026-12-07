package com.yashwanth.librarymanagement.modules.asset.validator;

import com.yashwanth.librarymanagement.modules.asset.exception.InvalidFileException;
import com.yashwanth.librarymanagement.modules.asset.exception.UnsupportedFileTypeException;
import com.yashwanth.librarymanagement.modules.asset.storage.AssetStorageProperties;
import com.yashwanth.librarymanagement.modules.asset.util.FileNameUtil;
import java.util.Set;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Component
public class AssetFileValidator {
    private static final Set<String> DANGEROUS_EXTENSIONS = Set.of("exe", "dll", "bat", "cmd", "sh", "ps1", "jar", "war",
            "class", "js", "html", "svg", "php");

    private final AssetStorageProperties properties;

    public AssetFileValidator(AssetStorageProperties properties) {
        this.properties = properties;
    }

    public void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidFileException("File is required");
        }
        if (file.getSize() > properties.maxFileSizeBytes()) {
            throw new InvalidFileException("File exceeds maximum allowed size");
        }
        String original = StringUtils.cleanPath(file.getOriginalFilename() == null ? "" : file.getOriginalFilename());
        if (original.contains("..") || original.contains("/") || original.contains("\\")) {
            throw new InvalidFileException("Invalid file name");
        }
        String extension = FileNameUtil.extension(original);
        if (extension.isBlank() || DANGEROUS_EXTENSIONS.contains(extension)) {
            throw new UnsupportedFileTypeException(extension);
        }
        if (!properties.allowedExtensions().contains(extension)) {
            throw new UnsupportedFileTypeException(extension);
        }
        String contentType = file.getContentType();
        if (contentType == null || !properties.allowedMimeTypes().contains(contentType)) {
            throw new UnsupportedFileTypeException(contentType == null ? "unknown" : contentType);
        }
    }
}
