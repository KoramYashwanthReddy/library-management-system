package com.yashwanth.librarymanagement.modules.auth.repository;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthRole;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import java.util.Collection;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface AuthUserRepository extends JpaRepository<AuthUser, UUID>, JpaSpecificationExecutor<AuthUser> {
    Optional<AuthUser> findByUsernameIgnoreCase(String username);

    Optional<AuthUser> findByEmailIgnoreCase(String email);

    boolean existsByUsernameIgnoreCase(String username);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmployeeMemberIdIgnoreCase(String employeeMemberId);

    Optional<AuthUser> findByEmployeeMemberIdIgnoreCase(String employeeMemberId);

    Optional<AuthUser> findFirstByRoleInAndStatusOrderByUpdatedAtAsc(Collection<AuthRole> roles, UserStatus status);
}
