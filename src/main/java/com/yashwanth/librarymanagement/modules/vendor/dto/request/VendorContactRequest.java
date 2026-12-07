package com.yashwanth.librarymanagement.modules.vendor.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record VendorContactRequest(@NotBlank String name, String designation, @Email String email, String phone,
        String mobile, boolean primaryContact) {}
