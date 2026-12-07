package com.yashwanth.librarymanagement.modules.vendor.util;

import java.security.SecureRandom;

public final class VendorCodeGenerator {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final char[] ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ".toCharArray();

    private VendorCodeGenerator() {}

    public static String code() {
        StringBuilder builder = new StringBuilder("VEN-");
        for (int i = 0; i < 8; i++) {
            builder.append(ALPHABET[RANDOM.nextInt(ALPHABET.length)]);
        }
        return builder.toString();
    }
}
