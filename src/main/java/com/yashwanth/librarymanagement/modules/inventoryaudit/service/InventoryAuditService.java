package com.yashwanth.librarymanagement.modules.inventoryaudit.service;

import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.CreateInventoryAuditRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.ScanInventoryItemRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.StockAdjustmentRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.UpdateInventoryAuditRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryAuditReportResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryAuditResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryDiscrepancyResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.PagedInventoryAuditResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.StockAdjustmentResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditType;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface InventoryAuditService {
    InventoryAuditResponse create(CreateInventoryAuditRequest request, String actor);
    PagedInventoryAuditResponse search(String query, UUID branchId, AuditStatus status, AuditType type,
            LocalDate from, LocalDate to, Pageable pageable);
    InventoryAuditResponse get(UUID id);
    InventoryAuditResponse update(UUID id, UpdateInventoryAuditRequest request, String actor);
    void delete(UUID id, String actor);
    InventoryAuditResponse start(UUID id, String actor);
    InventoryAuditResponse pause(UUID id, String actor);
    InventoryAuditResponse resume(UUID id, String actor);
    InventoryAuditResponse complete(UUID id, String actor);
    InventoryAuditResponse approve(UUID id, String actor);
    InventoryAuditResponse scan(UUID id, ScanInventoryItemRequest request, String actor);
    StockAdjustmentResponse adjust(UUID id, StockAdjustmentRequest request, String actor);
    List<InventoryDiscrepancyResponse> discrepancies(UUID id);
    InventoryAuditReportResponse report();
}
