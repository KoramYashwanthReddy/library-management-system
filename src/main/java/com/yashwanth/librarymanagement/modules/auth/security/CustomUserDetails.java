package com.yashwanth.librarymanagement.modules.auth.security;

import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

public record CustomUserDetails(AuthUser user) implements UserDetails {
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        Stream<SimpleGrantedAuthority> legacyRole = Stream.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
        Stream<SimpleGrantedAuthority> iamAuthorities = user.getRoles().stream()
                .flatMap(role -> Stream.concat(
                        Stream.of(new SimpleGrantedAuthority("ROLE_" + role.getCode())),
                        role.getPermissions().stream().map(permission -> new SimpleGrantedAuthority(permission.getCode()))));
        return Stream.concat(legacyRole, iamAuthorities).distinct().toList();
    }

    public UUID id() {
        return user.getId();
    }

    @Override
    public String getPassword() {
        return user.getPassword();
    }

    @Override
    public String getUsername() {
        return user.getUsername();
    }

    @Override
    public boolean isAccountNonExpired() {
        return user.isAccountNonExpired();
    }

    @Override
    public boolean isAccountNonLocked() {
        return user.isAccountNonLocked();
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return user.isCredentialsNonExpired();
    }

    @Override
    public boolean isEnabled() {
        return user.isEnabled();
    }
}
