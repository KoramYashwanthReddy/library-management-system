package com.yashwanth.librarymanagement.modules.publisher.dto.response;

import com.yashwanth.librarymanagement.common.enums.Status;
import java.util.UUID;

public record PublisherSummaryResponse(UUID id, String code, String name, String country, String city, Status status) {}
