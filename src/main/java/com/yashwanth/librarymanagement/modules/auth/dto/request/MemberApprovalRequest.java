package com.yashwanth.librarymanagement.modules.auth.dto.request;

import jakarta.validation.constraints.Size;

public record MemberApprovalRequest(@Size(max = 500) String remarks) {}
