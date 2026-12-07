package com.yashwanth.librarymanagement.modules.book.dto.request;

import com.yashwanth.librarymanagement.common.enums.Language;
import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.book.entity.BookAvailabilityStatus;
import com.yashwanth.librarymanagement.modules.book.entity.BookFormat;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.Set;
import java.util.UUID;

public record CreateBookRequest(
        @NotBlank @Size(max = 80) String code,
        @Size(max = 20) String isbn10,
        @Size(max = 20) String isbn13,
        @NotBlank @Size(max = 300) String title,
        @Size(max = 300) String subtitle,
        @Size(max = 5_000) String description,
        @Size(max = 80) String edition,
        Language language,
        @Min(1000) @Max(3000) Integer publicationYear,
        LocalDate publicationDate,
        @Min(1) Integer numberOfPages,
        BookFormat bookFormat,
        @Size(max = 500) String bookCoverUrl,
        @Size(max = 500) String thumbnailUrl,
        @NotNull UUID categoryId,
        UUID publisherId,
        @NotNull Set<UUID> authorIds,
        Set<@Size(max = 80) String> keywords,
        Set<@Size(max = 80) String> tags,
        @Size(max = 120) String shelfLocation,
        Status status,
        BookAvailabilityStatus availabilityStatus) {}
