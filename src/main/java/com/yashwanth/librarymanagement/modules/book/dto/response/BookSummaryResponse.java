package com.yashwanth.librarymanagement.modules.book.dto.response;

import com.yashwanth.librarymanagement.common.enums.Language;
import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.book.entity.BookAvailabilityStatus;
import com.yashwanth.librarymanagement.modules.book.entity.BookFormat;
import java.util.UUID;

public record BookSummaryResponse(
        UUID id,
        String code,
        String isbn13,
        String title,
        Language language,
        BookFormat bookFormat,
        Status status,
        BookAvailabilityStatus availabilityStatus) {}
