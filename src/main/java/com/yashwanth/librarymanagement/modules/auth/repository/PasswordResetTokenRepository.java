package com.yashwanth.librarymanagement.modules.auth.repository;

import com.yashwanth.librarymanagement.modules.auth.entity.PasswordResetToken;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, UUID> {
    Optional<PasswordResetToken> findByTokenHash(String tokenHash);

    Optional<PasswordResetToken> findByVerifiedTokenHash(String verifiedTokenHash);

    List<PasswordResetToken> findByUserIdAndUsedAtIsNullAndExpiresAtAfter(UUID userId, Instant now);
}
