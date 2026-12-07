package com.yashwanth.librarymanagement.modules.book.specification;

import com.yashwanth.librarymanagement.common.enums.Language;
import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.book.entity.BookFormat;
import jakarta.persistence.criteria.JoinType;
import java.util.UUID;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class BookSpecifications {
    public static Specification<Book> search(String query, UUID authorId, UUID categoryId, UUID publisherId,
            Integer publicationYear, Language language, BookFormat bookFormat, Status status, Boolean includeDeleted) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            criteriaQuery.distinct(true);
            var predicate = criteriaBuilder.conjunction();
            if (!Boolean.TRUE.equals(includeDeleted)) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.isFalse(root.get("deleted")));
            }
            if (categoryId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("category").get("id"), categoryId));
            }
            if (publisherId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("publisher").get("id"), publisherId));
            }
            if (authorId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.join("authors", JoinType.INNER).get("id"), authorId));
            }
            if (publicationYear != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("publicationYear"), publicationYear));
            }
            if (language != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("language"), language));
            }
            if (bookFormat != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("bookFormat"), bookFormat));
            }
            if (status != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("status"), status));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                var authors = root.join("authors", JoinType.LEFT);
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("code")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("isbn10")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("isbn13")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("subtitle")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(authors.get("fullName")), pattern)));
            }
            return predicate;
        };
    }
}
