package com.yashwanth.librarymanagement.modules.digitallibrary.repository;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.MediaStreamingSession;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MediaStreamingSessionRepository extends JpaRepository<MediaStreamingSession, UUID> {
}
