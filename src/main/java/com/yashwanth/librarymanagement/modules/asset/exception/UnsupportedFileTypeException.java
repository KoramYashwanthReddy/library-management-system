package com.yashwanth.librarymanagement.modules.asset.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class UnsupportedFileTypeException extends BusinessException {
    public UnsupportedFileTypeException(String fileType) {
        super("Unsupported file type: " + fileType);
    }
}
