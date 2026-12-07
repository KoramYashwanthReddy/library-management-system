package com.yashwanth.librarymanagement.modules.digitallibrary.repository;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalAnnotation;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DigitalAnnotationRepository extends JpaRepository<DigitalAnnotation, UUID> {
}
