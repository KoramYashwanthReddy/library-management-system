package com.yashwanth.librarymanagement.modules.disposal.dto.response;

import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalReasonType;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import java.math.BigDecimal;
import java.util.UUID;

public record DisposalItemResponse(UUID id, UUID bookCopyId, UUID bookId, String bookTitle, String isbn,
        String accessionNumber, BookCondition condition, UUID reasonId, String reasonName,
        DisposalReasonType reasonType, BigDecimal estimatedValue, String remarks) {}
