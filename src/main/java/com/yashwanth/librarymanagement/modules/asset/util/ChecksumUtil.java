package com.yashwanth.librarymanagement.modules.asset.util;

import com.yashwanth.librarymanagement.modules.asset.exception.InvalidFileException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import lombok.experimental.UtilityClass;

@UtilityClass
public class ChecksumUtil {
    public static String sha256(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException ex) {
            throw new InvalidFileException("SHA-256 checksum algorithm is unavailable");
        }
    }
}
