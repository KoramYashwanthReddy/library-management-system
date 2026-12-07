package com.yashwanth.librarymanagement.modules.digitallibrary.validator;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.BorrowStatus;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalAssetStatus;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalLibraryAsset;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalLicense;
import com.yashwanth.librarymanagement.modules.digitallibrary.exception.DigitalLibraryException;
import java.time.LocalDate;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
public class DigitalLibraryValidator {
    private static final Set<String> SUPPORTED_FORMATS = Set.of("PDF", "EPUB", "MOBI", "MP3", "MP4", "AAC", "WEBM",
            "WAV", "MOV", "AVI", "DOC", "DOCX", "PPT", "PPTX", "XLS", "XLSX", "CSV", "TXT", "HTML", "XML", "ZIP",
            "JPG", "JPEG", "PNG");

    public void validateFormat(String format) {
        if (format == null || !SUPPORTED_FORMATS.contains(format.toUpperCase())) {
            throw new DigitalLibraryException("Unsupported digital file format");
        }
    }

    public void ensureActive(DigitalLibraryAsset asset) {
        if (asset.getStatus() != DigitalAssetStatus.ACTIVE) {
            throw new DigitalLibraryException("Digital asset is not active");
        }
    }

    public void validateLicense(DigitalLicense license, long activeBorrows) {
        if (license.getEndDate().isBefore(LocalDate.now()) || license.getStartDate().isAfter(LocalDate.now())) {
            throw new DigitalLibraryException("Digital license is not valid for current date");
        }
        if (activeBorrows >= license.getMaxConcurrentUsers()) {
            throw new DigitalLibraryException("Concurrent user limit reached for digital license");
        }
    }

    public void ensureBorrowActive(BorrowStatus status) {
        if (status != BorrowStatus.ACTIVE) {
            throw new DigitalLibraryException("Digital borrow is not active");
        }
    }
}
