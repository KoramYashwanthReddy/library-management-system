package com.yashwanth.librarymanagement.modules.support.dto.response;

import java.time.Instant;
import java.util.List;

public record SupportServiceStatusResponse(String status, Instant timestamp, List<SupportServiceStatusItem> services) {
    public record SupportServiceStatusItem(String name, String status, String detail) {}
}
