package com.yashwanth.librarymanagement.modules.inventory.util;

import java.time.Year;
import java.util.UUID;
import lombok.experimental.UtilityClass;

@UtilityClass
public class InventoryCodeGenerator {
    private static final String INVENTORY_PREFIX = "INV";
    private static final String BARCODE_PREFIX = "LMS";
    private static final String QR_PREFIX = "QR";

    public static String inventoryNumber() {
        return INVENTORY_PREFIX + "-" + Year.now().getValue() + "-" + token();
    }

    public static String barcode() {
        return BARCODE_PREFIX + "-" + token();
    }

    public static String qrCode(String barcode) {
        return QR_PREFIX + ":" + barcode;
    }

    private static String token() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }
}
