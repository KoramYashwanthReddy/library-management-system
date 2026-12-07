package com.yashwanth.librarymanagement.modules.circulation.util;

import java.time.Year;
import java.util.UUID;
import lombok.experimental.UtilityClass;

@UtilityClass
public class CirculationNumberGenerator {
    public static String transactionNumber() {
        return "CIR-" + Year.now().getValue() + "-" + UUID.randomUUID().toString().replace("-", "")
                .substring(0, 12).toUpperCase();
    }
}
