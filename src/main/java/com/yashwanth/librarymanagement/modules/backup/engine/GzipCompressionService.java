package com.yashwanth.librarymanagement.modules.backup.engine;

import com.yashwanth.librarymanagement.modules.backup.exception.BackupException;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;
import org.springframework.stereotype.Service;

@Service
public class GzipCompressionService implements CompressionService {
    @Override
    public byte[] compress(byte[] content) {
        try (ByteArrayOutputStream output = new ByteArrayOutputStream();
                GZIPOutputStream gzip = new GZIPOutputStream(output)) {
            gzip.write(content);
            gzip.finish();
            return output.toByteArray();
        } catch (IOException ex) {
            throw new BackupException("Backup compression failed");
        }
    }

    @Override
    public byte[] decompress(byte[] content) {
        try (GZIPInputStream input = new GZIPInputStream(new ByteArrayInputStream(content))) {
            return input.readAllBytes();
        } catch (IOException ex) {
            throw new BackupException("Backup decompression failed");
        }
    }
}
