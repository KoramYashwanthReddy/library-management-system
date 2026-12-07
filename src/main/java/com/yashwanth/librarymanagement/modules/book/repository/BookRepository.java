package com.yashwanth.librarymanagement.modules.book.repository;

import com.yashwanth.librarymanagement.modules.book.entity.Book;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface BookRepository extends JpaRepository<Book, UUID>, JpaSpecificationExecutor<Book> {
    boolean existsByCodeIgnoreCaseAndDeletedFalse(String code);

    Optional<Book> findByIsbn13AndDeletedFalse(String isbn13);

    long countByDeletedFalse();
}
