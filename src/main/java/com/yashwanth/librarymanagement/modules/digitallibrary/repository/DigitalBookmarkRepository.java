package com.yashwanth.librarymanagement.modules.digitallibrary.repository;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalBookmark;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DigitalBookmarkRepository extends JpaRepository<DigitalBookmark, UUID> {
}
