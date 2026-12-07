package com.yashwanth.librarymanagement.common.util;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.exception.ValidationException;
import lombok.experimental.UtilityClass;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@UtilityClass
public class PaginationUtil {
    public static Pageable pageRequest(int pageNumber, int pageSize, String sortBy, Sort.Direction direction) {
        if (pageSize > ApiConstants.MAX_PAGE_SIZE) {
            throw new ValidationException("Page size must not exceed " + ApiConstants.MAX_PAGE_SIZE);
        }
        Sort sort = StringUtil.hasText(sortBy) ? Sort.by(direction, sortBy) : Sort.unsorted();
        return PageRequest.of(Math.max(pageNumber, 0), Math.max(pageSize, 1), sort);
    }
}
