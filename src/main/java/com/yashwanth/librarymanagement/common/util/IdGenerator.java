package com.yashwanth.librarymanagement.common.util;

import java.security.SecureRandom;
import java.util.UUID;
import lombok.experimental.UtilityClass;

@UtilityClass
public class IdGenerator {
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final char[] ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ".toCharArray();

    public static UUID uuid() {
        return UUID.randomUUID();
    }

    public static String readableId(String prefix, int length) {
        StringBuilder builder = new StringBuilder(prefix);
        for (int index = 0; index < length; index++) {
            builder.append(ALPHABET[SECURE_RANDOM.nextInt(ALPHABET.length)]);
        }
        return builder.toString();
    }
}
