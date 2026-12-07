package com.yashwanth.librarymanagement.modules.author.validator;

import com.yashwanth.librarymanagement.modules.author.exception.DuplicateAuthorException;
import com.yashwanth.librarymanagement.modules.author.exception.InvalidAuthorException;
import com.yashwanth.librarymanagement.modules.author.repository.AuthorRepository;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AuthorValidator {
    private final AuthorRepository authorRepository;

    public void validateUniqueCode(String code) {
        if (authorRepository.existsByCodeIgnoreCaseAndDeletedFalse(code)) {
            throw new DuplicateAuthorException("Author code already exists");
        }
    }

    public void validateDates(LocalDate dateOfBirth, LocalDate dateOfDeath) {
        if (dateOfBirth != null && dateOfDeath != null && dateOfDeath.isBefore(dateOfBirth)) {
            throw new InvalidAuthorException("Date of death cannot be before date of birth");
        }
    }
}
