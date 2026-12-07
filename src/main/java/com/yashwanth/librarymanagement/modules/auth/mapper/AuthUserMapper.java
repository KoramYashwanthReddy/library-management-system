package com.yashwanth.librarymanagement.modules.auth.mapper;

import com.yashwanth.librarymanagement.modules.auth.dto.response.UserResponse;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import java.util.stream.Stream;
import org.springframework.stereotype.Component;

@Component
public class AuthUserMapper {
    public UserResponse toResponse(AuthUser user) {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getGender() == null ? null : user.getGender().name(),
                user.getProfilePictureUrl(),
                user.getRole(),
                user.getStatus(),
                user.isEnabled(),
                user.getLastLogin(),
                user.getRoles().stream()
                        .flatMap(role -> Stream.concat(Stream.of("ROLE_" + role.getCode()),
                                role.getPermissions().stream().map(permission -> permission.getCode())))
                        .distinct()
                        .toList());
    }
}
