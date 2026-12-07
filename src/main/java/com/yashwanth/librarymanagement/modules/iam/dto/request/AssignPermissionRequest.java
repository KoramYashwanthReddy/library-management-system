package com.yashwanth.librarymanagement.modules.iam.dto.request;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record AssignPermissionRequest(@NotNull UUID roleId, @NotNull UUID permissionId) {}
