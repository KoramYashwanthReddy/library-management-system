package com.yashwanth.librarymanagement.modules.procurement.dto.request;

import jakarta.validation.constraints.NotBlank;

public record RejectPurchaseRequestRequest(@NotBlank String reason) {}
