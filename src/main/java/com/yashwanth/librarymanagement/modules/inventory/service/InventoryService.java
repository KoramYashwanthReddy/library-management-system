package com.yashwanth.librarymanagement.modules.inventory.service;

import com.yashwanth.librarymanagement.modules.inventory.dto.request.CreateBookCopyRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.request.UpdateBookCopyConditionRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.request.UpdateBookCopyRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.request.UpdateInventoryStatusRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.BookCopyResponse;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.InventoryStatisticsResponse;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.PagedInventoryResponse;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface InventoryService {
    BookCopyResponse register(CreateBookCopyRequest request, String actor);

    PagedInventoryResponse search(String query, UUID bookId, String shelf, String rack, InventoryStatus status,
            BookCondition condition, Boolean available, Boolean includeDeleted, Pageable pageable);

    BookCopyResponse get(UUID id);

    BookCopyResponse update(UUID id, UpdateBookCopyRequest request, String actor);

    void delete(UUID id, String actor);

    BookCopyResponse restore(UUID id, String actor);

    BookCopyResponse updateStatus(UUID id, UpdateInventoryStatusRequest request, String actor);

    BookCopyResponse updateCondition(UUID id, UpdateBookCopyConditionRequest request, String actor);

    BookCopyResponse getByBarcode(String barcode);

    List<BookCopyResponse> getByBook(UUID bookId);

    InventoryStatisticsResponse statistics();
}
