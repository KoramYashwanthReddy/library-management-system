package com.yashwanth.librarymanagement.modules.asset.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class DuplicateAssetException extends BusinessException {
    public DuplicateAssetException(String checksum) {
        super("Duplicate asset detected by checksum: " + checksum);
    }
}
