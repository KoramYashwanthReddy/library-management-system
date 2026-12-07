package com.yashwanth.librarymanagement.modules.audit.util;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.UUID;
import lombok.experimental.UtilityClass;

@UtilityClass
public class AuditNumberGenerator {
    public static String auditNumber() {
        return "AUD-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-"
                + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
    }
}
