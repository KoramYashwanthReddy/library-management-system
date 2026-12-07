package com.yashwanth.librarymanagement.modules.digitallibrary.repository;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalCollection;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DigitalCollectionRepository extends JpaRepository<DigitalCollection, UUID> {
}
