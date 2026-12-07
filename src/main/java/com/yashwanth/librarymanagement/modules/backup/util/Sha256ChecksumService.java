package com.yashwanth.librarymanagement.modules.backup.util;

import com.yashwanth.librarymanagement.modules.backup.exception.BackupException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import org.springframework.stereotype.Service;

@Service
public class Sha256ChecksumService implements ChecksumService {
    @Override
    public String sha256(byte[] content) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(content));
        } catch (NoSuchAlgorithmException ex) {
            throw new BackupException("SHA-256 checksum algorithm is unavailable");
        }
    }
}
