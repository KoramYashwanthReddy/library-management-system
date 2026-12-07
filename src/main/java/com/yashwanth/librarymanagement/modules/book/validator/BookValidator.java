package com.yashwanth.librarymanagement.modules.book.validator;

import com.yashwanth.librarymanagement.modules.book.exception.DuplicateBookException;
import com.yashwanth.librarymanagement.modules.book.exception.InvalidBookException;
import com.yashwanth.librarymanagement.modules.book.repository.BookRepository;
import com.yashwanth.librarymanagement.modules.book.util.IsbnUtil;
import java.time.LocalDate;
import java.time.Year;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class BookValidator {
    private final BookRepository bookRepository;

    public void validateUniqueForCreate(String code, String isbn13) {
        if (bookRepository.existsByCodeIgnoreCaseAndDeletedFalse(code)) {
            throw new DuplicateBookException("Book code already exists");
        }
        validateUniqueIsbn13(null, isbn13);
    }

    public void validateUniqueIsbn13(UUID id, String isbn13) {
        if (isbn13 == null || isbn13.isBlank()) {
            return;
        }
        bookRepository.findByIsbn13AndDeletedFalse(isbn13)
                .filter(book -> id == null || !book.getId().equals(id))
                .ifPresent(book -> { throw new DuplicateBookException("ISBN-13 already exists"); });
    }

    public void validateIsbn(String isbn10, String isbn13) {
        if (isbn10 != null && !isbn10.isBlank() && !IsbnUtil.validIsbn10(isbn10)) {
            throw new InvalidBookException("ISBN-10 is invalid");
        }
        if (isbn13 != null && !isbn13.isBlank() && !IsbnUtil.validIsbn13(isbn13)) {
            throw new InvalidBookException("ISBN-13 is invalid");
        }
    }

    public void validatePublication(Integer publicationYear, LocalDate publicationDate) {
        if (publicationYear != null && publicationYear > Year.now().getValue() + 1) {
            throw new InvalidBookException("Publication year is invalid");
        }
        if (publicationDate != null && publicationDate.isAfter(LocalDate.now().plusYears(1))) {
            throw new InvalidBookException("Publication date is invalid");
        }
    }
}
