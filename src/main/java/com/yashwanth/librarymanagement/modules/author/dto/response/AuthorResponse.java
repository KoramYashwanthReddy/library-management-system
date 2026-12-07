package com.yashwanth.librarymanagement.modules.author.dto.response;

import com.yashwanth.librarymanagement.common.enums.Gender;
import com.yashwanth.librarymanagement.common.enums.Status;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record AuthorResponse(
        UUID id,
        String code,
        String firstName,
        String middleName,
        String lastName,
        String fullName,
        String penName,
        String biography,
        LocalDate dateOfBirth,
        LocalDate dateOfDeath,
        Gender gender,
        String nationality,
        String website,
        String email,
        String phone,
        String photoUrl,
        Status status,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {}
