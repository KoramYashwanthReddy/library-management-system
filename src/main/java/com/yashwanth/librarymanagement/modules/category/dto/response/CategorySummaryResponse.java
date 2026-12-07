package com.yashwanth.librarymanagement.modules.category.dto.response;

import com.yashwanth.librarymanagement.common.enums.Status;
import java.util.UUID;

public record CategorySummaryResponse(UUID id, String code, String name, int level, int displayOrder, Status status) {}
