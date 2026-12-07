package com.yashwanth.librarymanagement.modules.author.service;

import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.author.dto.request.CreateAuthorRequest;
import com.yashwanth.librarymanagement.modules.author.dto.request.UpdateAuthorRequest;
import com.yashwanth.librarymanagement.modules.author.dto.request.UpdateAuthorStatusRequest;
import com.yashwanth.librarymanagement.modules.author.dto.response.AuthorResponse;
import com.yashwanth.librarymanagement.modules.author.dto.response.PagedAuthorResponse;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface AuthorService {
    AuthorResponse create(CreateAuthorRequest request, String actor);
    PagedAuthorResponse search(String query, String nationality, Status status, Boolean includeDeleted, Pageable pageable);
    AuthorResponse get(UUID id);
    AuthorResponse update(UUID id, UpdateAuthorRequest request, String actor);
    void delete(UUID id, String actor);
    AuthorResponse restore(UUID id, String actor);
    AuthorResponse updateStatus(UUID id, UpdateAuthorStatusRequest request, String actor);
}
