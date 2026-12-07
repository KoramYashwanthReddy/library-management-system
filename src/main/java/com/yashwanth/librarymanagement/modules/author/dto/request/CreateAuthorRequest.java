package com.yashwanth.librarymanagement.modules.author.dto.request;

import com.yashwanth.librarymanagement.common.enums.Gender;
import com.yashwanth.librarymanagement.common.enums.Status;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record CreateAuthorRequest(
        @NotBlank @Size(max = 80) String code,
        @NotBlank @Size(max = 100) String firstName,
        @Size(max = 100) String middleName,
        @NotBlank @Size(max = 100) String lastName,
        @Size(max = 160) String penName,
        @Size(max = 4_000) String biography,
        @Past LocalDate dateOfBirth,
        LocalDate dateOfDeath,
        Gender gender,
        @Size(max = 100) String nationality,
        @Size(max = 500) String website,
        @Email @Size(max = 254) String email,
        @Pattern(regexp = "^[+]?[0-9 .()\\-]{7,30}$", message = "Phone number is invalid") String phone,
        @Size(max = 500) String photoUrl,
        Status status) {}
