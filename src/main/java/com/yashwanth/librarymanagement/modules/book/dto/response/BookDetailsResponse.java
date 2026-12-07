package com.yashwanth.librarymanagement.modules.book.dto.response;

import com.yashwanth.librarymanagement.common.enums.Language;
import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.author.dto.response.AuthorSummaryResponse;
import com.yashwanth.librarymanagement.modules.book.entity.BookAvailabilityStatus;
import com.yashwanth.librarymanagement.modules.book.entity.BookFormat;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategorySummaryResponse;
import com.yashwanth.librarymanagement.modules.publisher.dto.response.PublisherSummaryResponse;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Set;
import java.util.UUID;

public record BookDetailsResponse(
        UUID id,
        String code,
        String isbn10,
        String isbn13,
        String title,
        String subtitle,
        String description,
        String edition,
        Language language,
        Integer publicationYear,
        LocalDate publicationDate,
        Integer numberOfPages,
        BookFormat bookFormat,
        String bookCoverUrl,
        String thumbnailUrl,
        CategorySummaryResponse category,
        PublisherSummaryResponse publisher,
        Set<AuthorSummaryResponse> authors,
        Set<String> keywords,
        Set<String> tags,
        String shelfLocation,
        Status status,
        BookAvailabilityStatus availabilityStatus,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {}
