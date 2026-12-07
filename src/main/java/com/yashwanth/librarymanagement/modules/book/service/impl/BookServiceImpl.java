package com.yashwanth.librarymanagement.modules.book.service.impl;

import com.yashwanth.librarymanagement.common.enums.Language;
import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.author.entity.Author;
import com.yashwanth.librarymanagement.modules.author.exception.AuthorNotFoundException;
import com.yashwanth.librarymanagement.modules.author.repository.AuthorRepository;
import com.yashwanth.librarymanagement.modules.book.dto.request.CreateBookRequest;
import com.yashwanth.librarymanagement.modules.book.dto.request.UpdateBookRequest;
import com.yashwanth.librarymanagement.modules.book.dto.request.UpdateBookStatusRequest;
import com.yashwanth.librarymanagement.modules.book.dto.response.BookDetailsResponse;
import com.yashwanth.librarymanagement.modules.book.dto.response.BookResponse;
import com.yashwanth.librarymanagement.modules.book.dto.response.PagedBookResponse;
import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.book.entity.BookAvailabilityStatus;
import com.yashwanth.librarymanagement.modules.book.entity.BookFormat;
import com.yashwanth.librarymanagement.modules.book.exception.BookNotFoundException;
import com.yashwanth.librarymanagement.modules.book.mapper.BookMapper;
import com.yashwanth.librarymanagement.modules.book.repository.BookRepository;
import com.yashwanth.librarymanagement.modules.book.service.BookService;
import com.yashwanth.librarymanagement.modules.book.specification.BookSpecifications;
import com.yashwanth.librarymanagement.modules.book.util.IsbnUtil;
import com.yashwanth.librarymanagement.modules.book.validator.BookValidator;
import com.yashwanth.librarymanagement.modules.category.entity.Category;
import com.yashwanth.librarymanagement.modules.category.exception.CategoryNotFoundException;
import com.yashwanth.librarymanagement.modules.category.repository.CategoryRepository;
import com.yashwanth.librarymanagement.modules.publisher.entity.Publisher;
import com.yashwanth.librarymanagement.modules.publisher.exception.PublisherNotFoundException;
import com.yashwanth.librarymanagement.modules.publisher.repository.PublisherRepository;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class BookServiceImpl implements BookService {
    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;
    private final PublisherRepository publisherRepository;
    private final AuthorRepository authorRepository;
    private final BookMapper mapper;
    private final BookValidator validator;

    @Override
    @Transactional
    public BookResponse create(CreateBookRequest request, String actor) {
        String isbn10 = IsbnUtil.digits(request.isbn10());
        String isbn13 = IsbnUtil.digits(request.isbn13());
        validator.validateUniqueForCreate(request.code(), isbn13);
        validator.validateIsbn(isbn10, isbn13);
        validator.validatePublication(request.publicationYear(), request.publicationDate());
        Book book = Book.builder()
                .code(request.code().toUpperCase())
                .isbn10(isbn10)
                .isbn13(isbn13)
                .title(request.title())
                .subtitle(request.subtitle())
                .description(request.description())
                .edition(request.edition())
                .language(request.language() == null ? Language.ENGLISH : request.language())
                .publicationYear(request.publicationYear())
                .publicationDate(request.publicationDate())
                .numberOfPages(request.numberOfPages())
                .bookFormat(request.bookFormat() == null ? BookFormat.HARDCOVER : request.bookFormat())
                .bookCoverUrl(request.bookCoverUrl())
                .thumbnailUrl(request.thumbnailUrl())
                .category(resolveCategory(request.categoryId()))
                .publisher(resolvePublisher(request.publisherId()))
                .authors(resolveAuthors(request.authorIds()))
                .keywords(normalizeValues(request.keywords()))
                .tags(normalizeValues(request.tags()))
                .shelfLocation(request.shelfLocation())
                .status(request.status() == null ? Status.ACTIVE : request.status())
                .availabilityStatus(request.availabilityStatus() == null ? BookAvailabilityStatus.AVAILABLE : request.availabilityStatus())
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        bookRepository.save(book);
        log.info("Book created id={} code={} actor={}", book.getId(), book.getCode(), actor);
        return mapper.toResponse(book);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedBookResponse search(String query, UUID authorId, UUID categoryId, UUID publisherId, Integer publicationYear,
            Language language, BookFormat bookFormat, Status status, Boolean includeDeleted, Pageable pageable) {
        var page = bookRepository.findAll(BookSpecifications.search(query, authorId, categoryId, publisherId,
                publicationYear, language, bookFormat, status, includeDeleted), pageable).map(mapper::toResponse);
        return new PagedBookResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public BookDetailsResponse get(UUID id) {
        return mapper.toDetails(findActive(id));
    }

    @Override
    @Transactional
    public BookResponse update(UUID id, UpdateBookRequest request, String actor) {
        Book book = findActive(id);
        String isbn10 = IsbnUtil.digits(request.isbn10());
        String isbn13 = IsbnUtil.digits(request.isbn13());
        validator.validateUniqueIsbn13(id, isbn13);
        validator.validateIsbn(isbn10, isbn13);
        validator.validatePublication(request.publicationYear(), request.publicationDate());
        book.setIsbn10(isbn10);
        book.setIsbn13(isbn13);
        book.setTitle(request.title());
        book.setSubtitle(request.subtitle());
        book.setDescription(request.description());
        book.setEdition(request.edition());
        book.setLanguage(request.language() == null ? book.getLanguage() : request.language());
        book.setPublicationYear(request.publicationYear());
        book.setPublicationDate(request.publicationDate());
        book.setNumberOfPages(request.numberOfPages());
        book.setBookFormat(request.bookFormat() == null ? book.getBookFormat() : request.bookFormat());
        book.setBookCoverUrl(request.bookCoverUrl());
        book.setThumbnailUrl(request.thumbnailUrl());
        book.setCategory(resolveCategory(request.categoryId()));
        book.setPublisher(resolvePublisher(request.publisherId()));
        book.setAuthors(resolveAuthors(request.authorIds()));
        book.setKeywords(normalizeValues(request.keywords()));
        book.setTags(normalizeValues(request.tags()));
        book.setShelfLocation(request.shelfLocation());
        book.setStatus(request.status() == null ? book.getStatus() : request.status());
        book.setAvailabilityStatus(request.availabilityStatus() == null ? book.getAvailabilityStatus() : request.availabilityStatus());
        book.setUpdatedBy(actor);
        bookRepository.save(book);
        log.info("Book updated id={} actor={}", id, actor);
        return mapper.toResponse(book);
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        Book book = findActive(id);
        book.setDeleted(true);
        book.setStatus(Status.DELETED);
        book.setAvailabilityStatus(BookAvailabilityStatus.ARCHIVED);
        book.setUpdatedBy(actor);
        bookRepository.save(book);
        log.info("Book soft-deleted id={} actor={}", id, actor);
    }

    @Override
    @Transactional
    public BookResponse restore(UUID id, String actor) {
        Book book = bookRepository.findById(id).orElseThrow(BookNotFoundException::new);
        book.setDeleted(false);
        book.setStatus(Status.ACTIVE);
        book.setAvailabilityStatus(BookAvailabilityStatus.AVAILABLE);
        book.setUpdatedBy(actor);
        bookRepository.save(book);
        log.info("Book restored id={} actor={}", id, actor);
        return mapper.toResponse(book);
    }

    @Override
    @Transactional
    public BookResponse updateStatus(UUID id, UpdateBookStatusRequest request, String actor) {
        Book book = findActive(id);
        book.setStatus(request.status());
        if (request.availabilityStatus() != null) {
            book.setAvailabilityStatus(request.availabilityStatus());
        }
        book.setUpdatedBy(actor);
        bookRepository.save(book);
        log.info("Book status changed id={} status={} actor={}", id, request.status(), actor);
        return mapper.toResponse(book);
    }

    private Book findActive(UUID id) {
        return bookRepository.findById(id).filter(book -> !book.isDeleted()).orElseThrow(BookNotFoundException::new);
    }

    private Category resolveCategory(UUID categoryId) {
        return categoryRepository.findById(categoryId)
                .filter(category -> !category.isDeleted())
                .orElseThrow(CategoryNotFoundException::new);
    }

    private Publisher resolvePublisher(UUID publisherId) {
        if (publisherId == null) {
            return null;
        }
        return publisherRepository.findById(publisherId)
                .filter(publisher -> !publisher.isDeleted())
                .orElseThrow(PublisherNotFoundException::new);
    }

    private Set<Author> resolveAuthors(Set<UUID> authorIds) {
        if (authorIds == null || authorIds.isEmpty()) {
            return new LinkedHashSet<>();
        }
        Set<Author> authors = new LinkedHashSet<>(authorRepository.findAllById(authorIds).stream()
                .filter(author -> !author.isDeleted())
                .toList());
        if (authors.size() != authorIds.size()) {
            throw new AuthorNotFoundException();
        }
        return authors;
    }

    private Set<String> normalizeValues(Set<String> values) {
        if (values == null) {
            return new LinkedHashSet<>();
        }
        return values.stream()
                .filter(value -> value != null && !value.isBlank())
                .map(String::trim)
                .collect(java.util.stream.Collectors.toCollection(LinkedHashSet::new));
    }
}
