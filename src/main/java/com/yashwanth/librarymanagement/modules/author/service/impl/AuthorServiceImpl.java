package com.yashwanth.librarymanagement.modules.author.service.impl;

import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.author.dto.request.CreateAuthorRequest;
import com.yashwanth.librarymanagement.modules.author.dto.request.UpdateAuthorRequest;
import com.yashwanth.librarymanagement.modules.author.dto.request.UpdateAuthorStatusRequest;
import com.yashwanth.librarymanagement.modules.author.dto.response.AuthorResponse;
import com.yashwanth.librarymanagement.modules.author.dto.response.PagedAuthorResponse;
import com.yashwanth.librarymanagement.modules.author.entity.Author;
import com.yashwanth.librarymanagement.modules.author.exception.AuthorNotFoundException;
import com.yashwanth.librarymanagement.modules.author.mapper.AuthorMapper;
import com.yashwanth.librarymanagement.modules.author.repository.AuthorRepository;
import com.yashwanth.librarymanagement.modules.author.service.AuthorService;
import com.yashwanth.librarymanagement.modules.author.specification.AuthorSpecifications;
import com.yashwanth.librarymanagement.modules.author.util.AuthorNameUtil;
import com.yashwanth.librarymanagement.modules.author.validator.AuthorValidator;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthorServiceImpl implements AuthorService {
    private final AuthorRepository authorRepository;
    private final AuthorMapper mapper;
    private final AuthorValidator validator;

    @Override
    @Transactional
    public AuthorResponse create(CreateAuthorRequest request, String actor) {
        validator.validateUniqueCode(request.code());
        validator.validateDates(request.dateOfBirth(), request.dateOfDeath());
        Author author = Author.builder()
                .code(request.code().toUpperCase())
                .firstName(request.firstName())
                .middleName(request.middleName())
                .lastName(request.lastName())
                .fullName(AuthorNameUtil.fullName(request.firstName(), request.middleName(), request.lastName()))
                .penName(request.penName())
                .biography(request.biography())
                .dateOfBirth(request.dateOfBirth())
                .dateOfDeath(request.dateOfDeath())
                .gender(request.gender())
                .nationality(request.nationality())
                .website(request.website())
                .email(request.email())
                .phone(request.phone())
                .photoUrl(request.photoUrl())
                .status(request.status() == null ? Status.ACTIVE : request.status())
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        authorRepository.save(author);
        log.info("Author created id={} code={} actor={}", author.getId(), author.getCode(), actor);
        return mapper.toResponse(author);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedAuthorResponse search(String query, String nationality, Status status, Boolean includeDeleted, Pageable pageable) {
        var page = authorRepository.findAll(AuthorSpecifications.search(query, nationality, status, includeDeleted), pageable)
                .map(mapper::toResponse);
        return new PagedAuthorResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public AuthorResponse get(UUID id) {
        return mapper.toResponse(findActive(id));
    }

    @Override
    @Transactional
    public AuthorResponse update(UUID id, UpdateAuthorRequest request, String actor) {
        validator.validateDates(request.dateOfBirth(), request.dateOfDeath());
        Author author = findActive(id);
        author.setFirstName(request.firstName());
        author.setMiddleName(request.middleName());
        author.setLastName(request.lastName());
        author.setFullName(AuthorNameUtil.fullName(request.firstName(), request.middleName(), request.lastName()));
        author.setPenName(request.penName());
        author.setBiography(request.biography());
        author.setDateOfBirth(request.dateOfBirth());
        author.setDateOfDeath(request.dateOfDeath());
        author.setGender(request.gender());
        author.setNationality(request.nationality());
        author.setWebsite(request.website());
        author.setEmail(request.email());
        author.setPhone(request.phone());
        author.setPhotoUrl(request.photoUrl());
        author.setStatus(request.status() == null ? author.getStatus() : request.status());
        author.setUpdatedBy(actor);
        authorRepository.save(author);
        log.info("Author updated id={} actor={}", id, actor);
        return mapper.toResponse(author);
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        Author author = findActive(id);
        author.setDeleted(true);
        author.setStatus(Status.DELETED);
        author.setUpdatedBy(actor);
        authorRepository.save(author);
        log.info("Author soft-deleted id={} actor={}", id, actor);
    }

    @Override
    @Transactional
    public AuthorResponse restore(UUID id, String actor) {
        Author author = authorRepository.findById(id).orElseThrow(AuthorNotFoundException::new);
        author.setDeleted(false);
        author.setStatus(Status.ACTIVE);
        author.setUpdatedBy(actor);
        authorRepository.save(author);
        log.info("Author restored id={} actor={}", id, actor);
        return mapper.toResponse(author);
    }

    @Override
    @Transactional
    public AuthorResponse updateStatus(UUID id, UpdateAuthorStatusRequest request, String actor) {
        Author author = findActive(id);
        author.setStatus(request.status());
        author.setUpdatedBy(actor);
        authorRepository.save(author);
        log.info("Author status changed id={} status={} actor={}", id, request.status(), actor);
        return mapper.toResponse(author);
    }

    private Author findActive(UUID id) {
        return authorRepository.findById(id)
                .filter(author -> !author.isDeleted())
                .orElseThrow(AuthorNotFoundException::new);
    }
}
