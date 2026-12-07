package com.yashwanth.librarymanagement.modules.inventoryaudit.entity;

public enum DiscrepancyType {
    MISSING,
    MISPLACED,
    DAMAGED,
    BARCODE_MISMATCH,
    RFID_MISMATCH,
    STATUS_MISMATCH,
    LOCATION_MISMATCH,
    DUPLICATE
}
