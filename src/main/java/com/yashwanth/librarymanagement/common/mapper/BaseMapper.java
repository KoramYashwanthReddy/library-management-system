package com.yashwanth.librarymanagement.common.mapper;

import java.util.List;

public interface BaseMapper<S, T> {
    T map(S source);

    default List<T> mapAll(List<S> sources) {
        return sources.stream().map(this::map).toList();
    }
}
