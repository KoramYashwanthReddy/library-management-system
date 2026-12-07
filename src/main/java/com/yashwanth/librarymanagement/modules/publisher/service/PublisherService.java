package com.yashwanth.librarymanagement.modules.publisher.service;

import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.publisher.dto.request.CreatePublisherRequest;
import com.yashwanth.librarymanagement.modules.publisher.dto.request.UpdatePublisherRequest;
import com.yashwanth.librarymanagement.modules.publisher.dto.request.UpdatePublisherStatusRequest;
import com.yashwanth.librarymanagement.modules.publisher.dto.response.PagedPublisherResponse;
import com.yashwanth.librarymanagement.modules.publisher.dto.response.PublisherResponse;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface PublisherService {
    PublisherResponse create(CreatePublisherRequest request, String actor);
    PagedPublisherResponse search(String query, String country, String city, Status status, Boolean includeDeleted,
            Pageable pageable);
    PublisherResponse get(UUID id);
    PublisherResponse update(UUID id, UpdatePublisherRequest request, String actor);
    void delete(UUID id, String actor);
    PublisherResponse restore(UUID id, String actor);
    PublisherResponse updateStatus(UUID id, UpdatePublisherStatusRequest request, String actor);
}
