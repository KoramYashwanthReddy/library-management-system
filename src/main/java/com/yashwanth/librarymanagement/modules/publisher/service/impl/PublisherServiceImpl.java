package com.yashwanth.librarymanagement.modules.publisher.service.impl;

import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.publisher.dto.request.CreatePublisherRequest;
import com.yashwanth.librarymanagement.modules.publisher.dto.request.UpdatePublisherRequest;
import com.yashwanth.librarymanagement.modules.publisher.dto.request.UpdatePublisherStatusRequest;
import com.yashwanth.librarymanagement.modules.publisher.dto.response.PagedPublisherResponse;
import com.yashwanth.librarymanagement.modules.publisher.dto.response.PublisherResponse;
import com.yashwanth.librarymanagement.modules.publisher.entity.Publisher;
import com.yashwanth.librarymanagement.modules.publisher.exception.PublisherNotFoundException;
import com.yashwanth.librarymanagement.modules.publisher.mapper.PublisherMapper;
import com.yashwanth.librarymanagement.modules.publisher.repository.PublisherRepository;
import com.yashwanth.librarymanagement.modules.publisher.service.PublisherService;
import com.yashwanth.librarymanagement.modules.publisher.specification.PublisherSpecifications;
import com.yashwanth.librarymanagement.modules.publisher.util.PublisherNormalizer;
import com.yashwanth.librarymanagement.modules.publisher.validator.PublisherValidator;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class PublisherServiceImpl implements PublisherService {
    private final PublisherRepository publisherRepository;
    private final PublisherMapper mapper;
    private final PublisherValidator validator;

    @Override
    @Transactional
    public PublisherResponse create(CreatePublisherRequest request, String actor) {
        String code = PublisherNormalizer.normalizeCode(request.code());
        String registrationNumber = PublisherNormalizer.normalizeBlank(request.registrationNumber());
        String email = PublisherNormalizer.normalizeBlank(request.email());
        validator.validateUniqueForCreate(code, registrationNumber, email);
        Publisher publisher = Publisher.builder()
                .code(code)
                .name(request.name())
                .registrationNumber(registrationNumber)
                .description(request.description())
                .email(email)
                .phoneNumber(request.phoneNumber())
                .website(request.website())
                .addressLine1(request.addressLine1())
                .addressLine2(request.addressLine2())
                .city(request.city())
                .state(request.state())
                .country(request.country())
                .postalCode(request.postalCode())
                .contactPerson(request.contactPerson())
                .contactEmail(PublisherNormalizer.normalizeBlank(request.contactEmail()))
                .contactPhone(request.contactPhone())
                .logoUrl(request.logoUrl())
                .status(request.status() == null ? Status.ACTIVE : request.status())
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        publisherRepository.save(publisher);
        log.info("Publisher created id={} code={} actor={}", publisher.getId(), publisher.getCode(), actor);
        return mapper.toResponse(publisher);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedPublisherResponse search(String query, String country, String city, Status status, Boolean includeDeleted,
            Pageable pageable) {
        var page = publisherRepository.findAll(PublisherSpecifications.search(query, country, city, status, includeDeleted),
                pageable).map(mapper::toResponse);
        return new PagedPublisherResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public PublisherResponse get(UUID id) {
        return mapper.toResponse(findActive(id));
    }

    @Override
    @Transactional
    public PublisherResponse update(UUID id, UpdatePublisherRequest request, String actor) {
        Publisher publisher = findActive(id);
        String registrationNumber = PublisherNormalizer.normalizeBlank(request.registrationNumber());
        String email = PublisherNormalizer.normalizeBlank(request.email());
        validator.validateRegistrationUnique(id, registrationNumber);
        validator.validateEmailUnique(id, email);
        publisher.setName(request.name());
        publisher.setRegistrationNumber(registrationNumber);
        publisher.setDescription(request.description());
        publisher.setEmail(email);
        publisher.setPhoneNumber(request.phoneNumber());
        publisher.setWebsite(request.website());
        publisher.setAddressLine1(request.addressLine1());
        publisher.setAddressLine2(request.addressLine2());
        publisher.setCity(request.city());
        publisher.setState(request.state());
        publisher.setCountry(request.country());
        publisher.setPostalCode(request.postalCode());
        publisher.setContactPerson(request.contactPerson());
        publisher.setContactEmail(PublisherNormalizer.normalizeBlank(request.contactEmail()));
        publisher.setContactPhone(request.contactPhone());
        publisher.setLogoUrl(request.logoUrl());
        publisher.setStatus(request.status() == null ? publisher.getStatus() : request.status());
        publisher.setUpdatedBy(actor);
        publisherRepository.save(publisher);
        log.info("Publisher updated id={} actor={}", id, actor);
        return mapper.toResponse(publisher);
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        Publisher publisher = findActive(id);
        publisher.setDeleted(true);
        publisher.setStatus(Status.DELETED);
        publisher.setUpdatedBy(actor);
        publisherRepository.save(publisher);
        log.info("Publisher soft-deleted id={} actor={}", id, actor);
    }

    @Override
    @Transactional
    public PublisherResponse restore(UUID id, String actor) {
        Publisher publisher = publisherRepository.findById(id).orElseThrow(PublisherNotFoundException::new);
        publisher.setDeleted(false);
        publisher.setStatus(Status.ACTIVE);
        publisher.setUpdatedBy(actor);
        publisherRepository.save(publisher);
        log.info("Publisher restored id={} actor={}", id, actor);
        return mapper.toResponse(publisher);
    }

    @Override
    @Transactional
    public PublisherResponse updateStatus(UUID id, UpdatePublisherStatusRequest request, String actor) {
        Publisher publisher = findActive(id);
        publisher.setStatus(request.status());
        publisher.setUpdatedBy(actor);
        publisherRepository.save(publisher);
        log.info("Publisher status changed id={} status={} actor={}", id, request.status(), actor);
        return mapper.toResponse(publisher);
    }

    private Publisher findActive(UUID id) {
        return publisherRepository.findById(id)
                .filter(publisher -> !publisher.isDeleted())
                .orElseThrow(PublisherNotFoundException::new);
    }
}
