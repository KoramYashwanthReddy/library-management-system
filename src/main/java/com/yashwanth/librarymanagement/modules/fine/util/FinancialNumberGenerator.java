package com.yashwanth.librarymanagement.modules.fine.util;

import java.time.Year;
import java.util.UUID;
import lombok.experimental.UtilityClass;

@UtilityClass
public class FinancialNumberGenerator {
    public static String fineNumber() {
        return "FIN-" + Year.now().getValue() + "-" + token();
    }

    public static String paymentNumber() {
        return "PAY-" + Year.now().getValue() + "-" + token();
    }

    public static String receiptNumber() {
        return "RCT-" + Year.now().getValue() + "-" + token();
    }

    private static String token() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }
}
