package com.yashwanth.librarymanagement.modules.notification.util;

import java.time.Year;
import java.util.UUID;
import lombok.experimental.UtilityClass;

@UtilityClass
public class NotificationNumberGenerator {
    public static String notificationNumber() {
        return "NTF-" + Year.now().getValue() + "-" + UUID.randomUUID().toString().replace("-", "")
                .substring(0, 12).toUpperCase();
    }
}
