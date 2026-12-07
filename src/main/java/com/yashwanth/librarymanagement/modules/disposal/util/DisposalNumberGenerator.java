package com.yashwanth.librarymanagement.modules.disposal.util;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public final class DisposalNumberGenerator {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final DateTimeFormatter DATE = DateTimeFormatter.BASIC_ISO_DATE;
    private static final char[] ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ".toCharArray();

    private DisposalNumberGenerator() {}

    public static String requestNumber() {
        return "DISP-" + LocalDate.now().format(DATE) + "-" + token();
    }

    public static String certificateNumber() {
        return "DCRT-" + LocalDate.now().format(DATE) + "-" + token();
    }

    private static String token() {
        StringBuilder builder = new StringBuilder(8);
        for (int i = 0; i < 8; i++) {
            builder.append(ALPHABET[RANDOM.nextInt(ALPHABET.length)]);
        }
        return builder.toString();
    }
}
