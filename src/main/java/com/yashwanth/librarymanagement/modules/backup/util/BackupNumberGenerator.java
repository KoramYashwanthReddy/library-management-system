package com.yashwanth.librarymanagement.modules.backup.util;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

public final class BackupNumberGenerator {
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.BASIC_ISO_DATE;

    private BackupNumberGenerator() {
    }

    public static String backupNumber() {
        return "BKP-" + LocalDate.now().format(DATE_FORMAT) + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    public static String restoreNumber() {
        return "RST-" + LocalDate.now().format(DATE_FORMAT) + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
