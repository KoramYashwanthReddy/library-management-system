package com.yashwanth.librarymanagement.modules.digitallibrary.validator;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalLicense;
import com.yashwanth.librarymanagement.modules.digitallibrary.exception.DigitalLibraryException;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class DigitalLibraryValidatorTests {
    private final DigitalLibraryValidator validator = new DigitalLibraryValidator();

    @Test
    void unsupportedFormatIsRejected() {
        assertThrows(DigitalLibraryException.class, () -> validator.validateFormat("exe"));
    }

    @Test
    void supportedFormatIsAccepted() {
        assertDoesNotThrow(() -> validator.validateFormat("epub"));
    }

    @Test
    void concurrentLicenseLimitIsEnforced() {
        DigitalLicense license = DigitalLicense.builder().startDate(LocalDate.now().minusDays(1))
                .endDate(LocalDate.now().plusDays(1)).maxConcurrentUsers(1).build();

        assertThrows(DigitalLibraryException.class, () -> validator.validateLicense(license, 1));
    }
}
