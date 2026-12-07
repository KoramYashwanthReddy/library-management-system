package com.yashwanth.librarymanagement.modules.member.util;

import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import java.time.Year;
import java.util.UUID;
import lombok.experimental.UtilityClass;

@UtilityClass
public class MembershipCodeGenerator {
    public static String membershipNumber(MemberType memberType) {
        return "MBR-" + Year.now().getValue() + "-" + memberType.name().substring(0, 3) + "-" + token();
    }

    public static String memberCode(MemberType memberType) {
        return memberType.name().substring(0, 3) + "-" + token();
    }

    private static String token() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();
    }
}
