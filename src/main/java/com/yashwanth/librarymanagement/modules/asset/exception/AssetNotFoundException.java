package com.yashwanth.librarymanagement.modules.asset.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;
import java.util.UUID;

public class AssetNotFoundException extends BusinessException {
    public AssetNotFoundException(UUID id) {
        super("Asset not found: " + id);
    }
}
