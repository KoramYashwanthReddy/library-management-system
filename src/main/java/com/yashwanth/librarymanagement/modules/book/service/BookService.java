package com.yashwanth.librarymanagement.modules.book.service;

import com.yashwanth.librarymanagement.common.enums.Language;
import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.book.dto.request.CreateBookRequest;
import com.yashwanth.librarymanagement.modules.book.dto.request.UpdateBookRequest;
import com.yashwanth.librarymanagement.modules.book.dto.request.UpdateBookStatusRequest;
import com.yashwanth.librarymanagement.modules.book.dto.response.BookDetailsResponse;
import com.yashwanth.librarymanagement.modules.book.dto.response.BookResponse;
import com.yashwanth.librarymanagement.modules.book.dto.response.PagedBookResponse;
import com.yashwanth.librarymanagement.modules.book.entity.BookFormat;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface BookService {
    BookResponse create(CreateBookRequest request, String actor);
    PagedBookResponse search(String query, UUID authorId, UUID categoryId, UUID publisherId, Integer publicationYear,
            Language language, BookFormat bookFormat, Status status, Boolean includeDeleted, Pageable pageable);
    BookDetailsResponse get(UUID id);
    BookResponse update(UUID id, UpdateBookRequest request, String actor);
    void delete(UUID id, String actor);
    BookResponse restore(UUID id, String actor);
    BookResponse updateStatus(UUID id, UpdateBookStatusRequest request, String actor);
}
