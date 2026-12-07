package com.yashwanth.librarymanagement.modules.member.util;

import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import java.time.Period;
import lombok.experimental.UtilityClass;

@UtilityClass
public class MembershipRules {
    public static int defaultBorrowLimit(MemberType memberType) {
        return switch (memberType) {
            case STUDENT -> 5;
            case FACULTY -> 12;
            case STAFF -> 8;
            case EXTERNAL_MEMBER -> 3;
            case RESEARCH_SCHOLAR -> 10;
        };
    }

    public static Period defaultMembershipDuration(MemberType memberType) {
        return switch (memberType) {
            case STUDENT, RESEARCH_SCHOLAR -> Period.ofYears(1);
            case FACULTY, STAFF -> Period.ofYears(3);
            case EXTERNAL_MEMBER -> Period.ofMonths(6);
        };
    }

    public static Period defaultRenewalPeriod(MemberType memberType) {
        return switch (memberType) {
            case EXTERNAL_MEMBER -> Period.ofMonths(6);
            default -> Period.ofYears(1);
        };
    }

    public static int gracePeriodDays(MemberType memberType) {
        return memberType == MemberType.EXTERNAL_MEMBER ? 3 : 7;
    }

    public static boolean fineEligible(MemberType memberType) {
        return memberType != MemberType.FACULTY;
    }
}
