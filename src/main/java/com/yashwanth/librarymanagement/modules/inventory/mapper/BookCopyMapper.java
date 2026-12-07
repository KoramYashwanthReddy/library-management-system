package com.yashwanth.librarymanagement.modules.inventory.mapper;

import com.yashwanth.librarymanagement.modules.book.mapper.BookMapper;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.BookCopyResponse;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.InventorySummaryResponse;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class BookCopyMapper {
    private final BookMapper bookMapper;

    public BookCopyResponse toResponse(BookCopy copy) {
        return new BookCopyResponse(copy.getId(), copy.getInventoryNumber(), copy.getBarcode(), copy.getQrCode(),
                copy.getRfidTag(), bookMapper.toSummary(copy.getBook()), copy.getAcquisitionDate(),
                copy.getPurchasePrice(), copy.getVendor(), copy.getBranch() == null ? null : copy.getBranch().getId(),
                copy.getBranch() == null ? null : copy.getBranch().getBranchName(), copy.getShelf(), copy.getRack(), copy.getCondition(),
                copy.getStatus(), copy.isAvailable(), copy.getLastInventoryAudit(), copy.getRemarks(),
                copy.isDeleted(), copy.getCreatedAt(), copy.getUpdatedAt(), copy.getCreatedBy(), copy.getUpdatedBy());
    }

    public InventorySummaryResponse toSummary(BookCopy copy) {
        return new InventorySummaryResponse(copy.getId(), copy.getInventoryNumber(), copy.getBarcode(),
                copy.getBook().getCode(), copy.getBook().getTitle(), copy.getShelf(), copy.getRack(),
                copy.getCondition(), copy.getStatus(), copy.isAvailable());
    }
}
