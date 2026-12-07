package com.yashwanth.librarymanagement.modules.auth.repository;

import com.yashwanth.librarymanagement.modules.auth.entity.RegistrationOtp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RegistrationOtpRepository extends JpaRepository<RegistrationOtp, UUID> {
    List<RegistrationOtp> findByEmailIgnoreCaseAndUsedAtIsNullAndExpiresAtAfter(String email, Instant now);

    Optional<RegistrationOtp> findByVerifiedTokenHash(String verifiedTokenHash);
}
