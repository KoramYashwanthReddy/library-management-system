package com.yashwanth.librarymanagement.modules.book.mapper;

import com.yashwanth.librarymanagement.modules.author.dto.response.AuthorSummaryResponse;
import com.yashwanth.librarymanagement.modules.author.entity.Author;
import com.yashwanth.librarymanagement.modules.book.dto.response.BookDetailsResponse;
import com.yashwanth.librarymanagement.modules.book.dto.response.BookResponse;
import com.yashwanth.librarymanagement.modules.book.dto.response.BookSummaryResponse;
import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategorySummaryResponse;
import com.yashwanth.librarymanagement.modules.category.entity.Category;
import com.yashwanth.librarymanagement.modules.publisher.dto.response.PublisherSummaryResponse;
import com.yashwanth.librarymanagement.modules.publisher.entity.Publisher;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
public class BookMapper {
    public BookResponse toResponse(Book book) {
        return new BookResponse(book.getId(), book.getCode(), book.getIsbn10(), book.getIsbn13(), book.getTitle(),
                book.getSubtitle(), book.getEdition(), book.getLanguage(), book.getPublicationYear(),
                book.getPublicationDate(), book.getNumberOfPages(), book.getBookFormat(), book.getBookCoverUrl(),
                book.getThumbnailUrl(), toCategorySummary(book.getCategory()), toPublisherSummary(book.getPublisher()),
                toAuthorSummaries(book.getAuthors()), Set.copyOf(book.getKeywords()), Set.copyOf(book.getTags()),
                book.getShelfLocation(), book.getStatus(), book.getAvailabilityStatus(), book.isDeleted(),
                book.getCreatedAt(), book.getUpdatedAt());
    }

    public BookDetailsResponse toDetails(Book book) {
        return new BookDetailsResponse(book.getId(), book.getCode(), book.getIsbn10(), book.getIsbn13(), book.getTitle(),
                book.getSubtitle(), book.getDescription(), book.getEdition(), book.getLanguage(), book.getPublicationYear(),
                book.getPublicationDate(), book.getNumberOfPages(), book.getBookFormat(), book.getBookCoverUrl(),
                book.getThumbnailUrl(), toCategorySummary(book.getCategory()), toPublisherSummary(book.getPublisher()),
                toAuthorSummaries(book.getAuthors()), Set.copyOf(book.getKeywords()), Set.copyOf(book.getTags()),
                book.getShelfLocation(), book.getStatus(), book.getAvailabilityStatus(), book.isDeleted(),
                book.getCreatedAt(), book.getUpdatedAt(), book.getCreatedBy(), book.getUpdatedBy());
    }

    public BookSummaryResponse toSummary(Book book) {
        return new BookSummaryResponse(book.getId(), book.getCode(), book.getIsbn13(), book.getTitle(),
                book.getLanguage(), book.getBookFormat(), book.getStatus(), book.getAvailabilityStatus());
    }

    private CategorySummaryResponse toCategorySummary(Category category) {
        return new CategorySummaryResponse(category.getId(), category.getCode(), category.getName(), category.getLevel(),
                category.getDisplayOrder(), category.getStatus());
    }

    private PublisherSummaryResponse toPublisherSummary(Publisher publisher) {
        if (publisher == null) {
            return null;
        }
        return new PublisherSummaryResponse(publisher.getId(), publisher.getCode(), publisher.getName(),
                publisher.getCountry(), publisher.getCity(), publisher.getStatus());
    }

    private Set<AuthorSummaryResponse> toAuthorSummaries(Set<Author> authors) {
        return authors.stream()
                .sorted(Comparator.comparing(Author::getFullName))
                .map(author -> new AuthorSummaryResponse(author.getId(), author.getCode(), author.getFullName(),
                        author.getPenName(), author.getNationality(), author.getStatus()))
                .collect(Collectors.toCollection(LinkedHashSet::new));
    }
}
