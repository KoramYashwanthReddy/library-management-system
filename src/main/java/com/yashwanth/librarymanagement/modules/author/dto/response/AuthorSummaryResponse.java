package com.yashwanth.librarymanagement.modules.author.dto.response;

import com.yashwanth.librarymanagement.common.enums.Status;
import java.util.UUID;

public record AuthorSummaryResponse(UUID id, String code, String fullName, String penName, String nationality, Status status) {}
