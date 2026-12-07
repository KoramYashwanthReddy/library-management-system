package com.yashwanth.librarymanagement.modules.publisher.dto.request;

import com.yashwanth.librarymanagement.common.enums.Status;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreatePublisherRequest(
        @NotBlank @Size(max = 80) String code,
        @NotBlank @Size(max = 200) String name,
        @Size(max = 120) String registrationNumber,
        @Size(max = 1_500) String description,
        @Email @Size(max = 254) String email,
        @Pattern(regexp = "^[+]?[0-9 .()\\-]{7,30}$", message = "Phone number is invalid") String phoneNumber,
        @Size(max = 500) String website,
        @Size(max = 255) String addressLine1,
        @Size(max = 255) String addressLine2,
        @Size(max = 120) String city,
        @Size(max = 120) String state,
        @Size(max = 120) String country,
        @Size(max = 30) String postalCode,
        @Size(max = 160) String contactPerson,
        @Email @Size(max = 254) String contactEmail,
        @Pattern(regexp = "^[+]?[0-9 .()\\-]{7,30}$", message = "Contact phone number is invalid") String contactPhone,
        @Size(max = 500) String logoUrl,
        Status status) {}
