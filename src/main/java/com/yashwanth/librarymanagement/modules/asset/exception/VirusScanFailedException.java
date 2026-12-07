package com.yashwanth.librarymanagement.modules.asset.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class VirusScanFailedException extends BusinessException {
    public VirusScanFailedException(String message) {
        super(message);
    }
}
