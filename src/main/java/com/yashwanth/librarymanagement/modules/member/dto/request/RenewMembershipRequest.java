package com.yashwanth.librarymanagement.modules.member.dto.request;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record RenewMembershipRequest(
        @NotNull @Future LocalDate newExpiryDate,
        @Size(max = 1500) String remarks) {}
