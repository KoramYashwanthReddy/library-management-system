package com.yashwanth.librarymanagement.modules.procurement.util;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public final class ProcurementNumberGenerator {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final DateTimeFormatter DATE = DateTimeFormatter.BASIC_ISO_DATE;
    private static final char[] ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ".toCharArray();

    private ProcurementNumberGenerator() {}

    public static String requestNumber() {
        return "PR-" + LocalDate.now().format(DATE) + "-" + token();
    }

    public static String orderNumber() {
        return "PO-" + LocalDate.now().format(DATE) + "-" + token();
    }

    public static String receiptNumber() {
        return "GRN-" + LocalDate.now().format(DATE) + "-" + token();
    }

    public static String invoiceNumber() {
        return "INV-" + LocalDate.now().format(DATE) + "-" + token();
    }

    private static String token() {
        StringBuilder builder = new StringBuilder(8);
        for (int i = 0; i < 8; i++) {
            builder.append(ALPHABET[RANDOM.nextInt(ALPHABET.length)]);
        }
        return builder.toString();
    }
}
