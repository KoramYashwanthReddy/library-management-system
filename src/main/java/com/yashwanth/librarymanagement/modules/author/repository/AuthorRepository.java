package com.yashwanth.librarymanagement.modules.author.repository;

import com.yashwanth.librarymanagement.modules.author.entity.Author;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface AuthorRepository extends JpaRepository<Author, UUID>, JpaSpecificationExecutor<Author> {
    boolean existsByCodeIgnoreCaseAndDeletedFalse(String code);

    Optional<Author> findByCodeIgnoreCaseAndDeletedFalse(String code);
}
