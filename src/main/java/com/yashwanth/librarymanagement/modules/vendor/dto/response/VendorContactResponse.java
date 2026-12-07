package com.yashwanth.librarymanagement.modules.vendor.dto.response;

import java.util.UUID;

public record VendorContactResponse(UUID id, String name, String designation, String email, String phone, String mobile,
        boolean primaryContact) {}
