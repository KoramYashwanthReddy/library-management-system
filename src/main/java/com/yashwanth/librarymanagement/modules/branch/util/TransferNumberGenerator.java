package com.yashwanth.librarymanagement.modules.branch.util;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

public final class TransferNumberGenerator {
    private static final DateTimeFormatter DATE = DateTimeFormatter.BASIC_ISO_DATE;

    private TransferNumberGenerator() {}

    public static String transferNumber() {
        return "BTR-" + DATE.format(LocalDate.now()) + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
