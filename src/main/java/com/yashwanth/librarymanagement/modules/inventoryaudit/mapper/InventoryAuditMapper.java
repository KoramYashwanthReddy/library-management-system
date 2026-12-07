package com.yashwanth.librarymanagement.modules.inventoryaudit.mapper;

import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryAuditItemResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryAuditResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryDiscrepancyResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.StockAdjustmentResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryAudit;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryAuditItem;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryDiscrepancy;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.StockAdjustment;
import org.springframework.stereotype.Component;

@Component
public class InventoryAuditMapper {
    public InventoryAuditResponse toResponse(InventoryAudit audit) {
        return new InventoryAuditResponse(audit.getId(), audit.getAuditNumber(), audit.getBranch().getId(),
                audit.getBranch().getBranchName(), audit.getAuditName(), audit.getAuditType(), audit.getAuditStatus(),
                audit.getScheduledDate(), audit.getStartedDate(), audit.getCompletedDate(), audit.getRemarks(),
                audit.getCreatedBy(), audit.getApprovedBy(), audit.getCreatedAt(), audit.getUpdatedAt(),
                audit.getItems().stream().map(this::toResponse).toList(),
                audit.getDiscrepancies().stream().map(this::toResponse).toList());
    }

    public InventoryAuditItemResponse toResponse(InventoryAuditItem item) {
        return new InventoryAuditItemResponse(item.getId(), item.getBookCopy().getId(), item.getBook().getId(),
                item.getBook().getTitle(), item.getIsbn(), item.getAccessionNumber(), item.getExpectedLocation(),
                item.getActualLocation(), item.getBarcode(), item.getRfidTag(), item.getPhysicalCondition(),
                item.getVerificationStatus(), item.getRemarks());
    }

    public InventoryDiscrepancyResponse toResponse(InventoryDiscrepancy discrepancy) {
        return new InventoryDiscrepancyResponse(discrepancy.getId(), discrepancy.getBookCopy().getId(),
                discrepancy.getBookCopy().getInventoryNumber(), discrepancy.getDiscrepancyType(),
                discrepancy.getExpectedValue(), discrepancy.getActualValue(), discrepancy.getSeverity(),
                discrepancy.isResolved(), discrepancy.getResolutionRemarks());
    }

    public StockAdjustmentResponse toResponse(StockAdjustment adjustment) {
        return new StockAdjustmentResponse(adjustment.getId(), adjustment.getAudit().getId(), adjustment.getBookCopy().getId(),
                adjustment.getAdjustmentReason(), adjustment.getOldStatus(), adjustment.getNewStatus(),
                adjustment.getAdjustedBy(), adjustment.getAdjustedDate(), adjustment.getRemarks());
    }
}
