package com.yashwanth.librarymanagement.modules.publisher.repository;

import com.yashwanth.librarymanagement.modules.publisher.entity.Publisher;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface PublisherRepository extends JpaRepository<Publisher, UUID>, JpaSpecificationExecutor<Publisher> {
    boolean existsByCodeIgnoreCaseAndDeletedFalse(String code);

    Optional<Publisher> findByRegistrationNumberIgnoreCaseAndDeletedFalse(String registrationNumber);

    Optional<Publisher> findByEmailIgnoreCaseAndDeletedFalse(String email);
}
