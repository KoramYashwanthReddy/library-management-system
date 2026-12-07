package com.yashwanth.librarymanagement.modules.digitallibrary.util;

import com.yashwanth.librarymanagement.modules.digitallibrary.exception.DigitalLibraryException;
import java.security.MessageDigest;
import java.util.HexFormat;
import org.springframework.stereotype.Service;

@Service
public class DigitalChecksumService {
    public String sha256(byte[] content) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(content));
        } catch (Exception ex) {
            throw new DigitalLibraryException("Unable to calculate checksum");
        }
    }
}
