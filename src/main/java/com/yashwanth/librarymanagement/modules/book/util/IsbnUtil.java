package com.yashwanth.librarymanagement.modules.book.util;

import lombok.experimental.UtilityClass;

@UtilityClass
public class IsbnUtil {
    public static String digits(String value) {
        return value == null ? null : value.replaceAll("[^0-9Xx]", "").toUpperCase();
    }

    public static boolean validIsbn10(String value) {
        String isbn = digits(value);
        if (isbn == null || isbn.length() != 10) {
            return false;
        }
        int sum = 0;
        for (int index = 0; index < 10; index++) {
            char character = isbn.charAt(index);
            int digit = character == 'X' && index == 9 ? 10 : Character.digit(character, 10);
            if (digit < 0) {
                return false;
            }
            sum += digit * (10 - index);
        }
        return sum % 11 == 0;
    }

    public static boolean validIsbn13(String value) {
        String isbn = digits(value);
        if (isbn == null || isbn.length() != 13 || !isbn.chars().allMatch(Character::isDigit)) {
            return false;
        }
        int sum = 0;
        for (int index = 0; index < 13; index++) {
            int digit = Character.digit(isbn.charAt(index), 10);
            sum += index % 2 == 0 ? digit : digit * 3;
        }
        return sum % 10 == 0;
    }
}
