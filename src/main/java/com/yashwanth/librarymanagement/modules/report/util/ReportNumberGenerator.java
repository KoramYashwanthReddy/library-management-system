package com.yashwanth.librarymanagement.modules.report.util;

import java.time.Year;
import java.util.UUID;
import lombok.experimental.UtilityClass;

@UtilityClass
public class ReportNumberGenerator {
    public static String reportNumber() {
        return "RPT-" + Year.now().getValue() + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }
}
