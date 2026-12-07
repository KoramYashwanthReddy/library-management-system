package com.yashwanth.librarymanagement.modules.auth.validator;

import com.yashwanth.librarymanagement.modules.auth.config.AuthenticationProperties;
import com.yashwanth.librarymanagement.modules.auth.exception.PasswordPolicyException;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PasswordPolicyValidator {

    private final AuthenticationProperties properties;

    public void validate(String password, String confirmPassword) {
        if (password == null || !password.equals(confirmPassword)) {
            throw new PasswordPolicyException("Password confirmation does not match");
        }
        AuthenticationProperties.Password policy = properties.password();
        if (password.length() < policy.minLength()) {
            throw new PasswordPolicyException("Password does not meet the minimum length requirement");
        }
        if (policy.requireUppercase() && password.chars().noneMatch(Character::isUpperCase)) {
            throw new PasswordPolicyException("Password must contain an uppercase character");
        }
        if (policy.requireLowercase() && password.chars().noneMatch(Character::isLowerCase)) {
            throw new PasswordPolicyException("Password must contain a lowercase character");
        }
        if (policy.requireNumber() && password.chars().noneMatch(Character::isDigit)) {
            throw new PasswordPolicyException("Password must contain a number");
        }
        if (policy.requireSpecialCharacter() && password.chars().noneMatch(ch -> !Character.isLetterOrDigit(ch))) {
            throw new PasswordPolicyException("Password must contain a special character");
        }
        if (Pattern.compile(policy.weakPasswordPattern()).matcher(password).matches()) {
            throw new PasswordPolicyException("Password is too weak");
        }
    }
}
