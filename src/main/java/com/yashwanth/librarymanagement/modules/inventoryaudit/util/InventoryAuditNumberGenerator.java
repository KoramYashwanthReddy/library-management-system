package com.yashwanth.librarymanagement.modules.inventoryaudit.util;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public final class InventoryAuditNumberGenerator {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final DateTimeFormatter DATE = DateTimeFormatter.BASIC_ISO_DATE;
    private static final char[] ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ".toCharArray();

    private InventoryAuditNumberGenerator() {}

    public static String auditNumber() {
        StringBuilder builder = new StringBuilder("IA-").append(LocalDate.now().format(DATE)).append("-");
        for (int i = 0; i < 8; i++) {
            builder.append(ALPHABET[RANDOM.nextInt(ALPHABET.length)]);
        }
        return builder.toString();
    }
}
