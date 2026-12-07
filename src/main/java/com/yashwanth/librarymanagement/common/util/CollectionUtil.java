package com.yashwanth.librarymanagement.common.util;

import java.util.Collection;
import java.util.List;
import java.util.Objects;
import lombok.experimental.UtilityClass;

@UtilityClass
public class CollectionUtil {
    public static boolean isEmpty(Collection<?> values) {
        return values == null || values.isEmpty();
    }

    public static <T> List<T> nullSafeList(List<T> values) {
        return values == null ? List.of() : List.copyOf(values);
    }

    public static <T> List<T> withoutNulls(Collection<T> values) {
        return values == null ? List.of() : values.stream().filter(Objects::nonNull).toList();
    }
}
