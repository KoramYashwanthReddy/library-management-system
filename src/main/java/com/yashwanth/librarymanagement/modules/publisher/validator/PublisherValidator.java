package com.yashwanth.librarymanagement.modules.publisher.validator;

import com.yashwanth.librarymanagement.modules.publisher.exception.DuplicatePublisherException;
import com.yashwanth.librarymanagement.modules.publisher.repository.PublisherRepository;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PublisherValidator {
    private final PublisherRepository publisherRepository;

    public void validateUniqueForCreate(String code, String registrationNumber, String email) {
        if (publisherRepository.existsByCodeIgnoreCaseAndDeletedFalse(code)) {
            throw new DuplicatePublisherException("Publisher code already exists");
        }
        validateRegistrationUnique(null, registrationNumber);
        validateEmailUnique(null, email);
    }

    public void validateRegistrationUnique(UUID id, String registrationNumber) {
        if (registrationNumber == null || registrationNumber.isBlank()) {
            return;
        }
        publisherRepository.findByRegistrationNumberIgnoreCaseAndDeletedFalse(registrationNumber)
                .filter(publisher -> id == null || !publisher.getId().equals(id))
                .ifPresent(publisher -> { throw new DuplicatePublisherException("Registration number already exists"); });
    }

    public void validateEmailUnique(UUID id, String email) {
        if (email == null || email.isBlank()) {
            return;
        }
        publisherRepository.findByEmailIgnoreCaseAndDeletedFalse(email)
                .filter(publisher -> id == null || !publisher.getId().equals(id))
                .ifPresent(publisher -> { throw new DuplicatePublisherException("Publisher email already exists"); });
    }
}
