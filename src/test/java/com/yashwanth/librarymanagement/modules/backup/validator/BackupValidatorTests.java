package com.yashwanth.librarymanagement.modules.backup.validator;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.yashwanth.librarymanagement.modules.backup.exception.BackupException;
import org.junit.jupiter.api.Test;

class BackupValidatorTests {
    private final BackupValidator validator = new BackupValidator();

    @Test
    void runningBackupPreventsNewBackup() {
        assertThrows(BackupException.class, () -> validator.ensureNoRunningBackup(true));
    }

    @Test
    void validRetentionPolicyIsAccepted() {
        assertDoesNotThrow(() -> validator.ensureRetentionValid(30));
    }
}
