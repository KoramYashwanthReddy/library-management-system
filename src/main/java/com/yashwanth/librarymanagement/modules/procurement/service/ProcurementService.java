package com.yashwanth.librarymanagement.modules.procurement.service;

import com.yashwanth.librarymanagement.modules.procurement.dto.request.CreateGoodsReceiptRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.CreateInvoiceRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.CreatePurchaseOrderRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.CreatePurchaseRequestRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.RejectPurchaseRequestRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.UpdatePurchaseRequestRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.GoodsReceiptResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.InvoiceResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PagedPurchaseOrderResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PagedPurchaseRequestResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PurchaseOrderResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PurchaseRequestResponse;
import com.yashwanth.librarymanagement.modules.procurement.entity.Priority;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrderStatus;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestStatus;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface ProcurementService {
    PurchaseRequestResponse createRequest(CreatePurchaseRequestRequest request, String actor);

    PagedPurchaseRequestResponse searchRequests(String query, String requestNumber, UUID branchId,
            PurchaseRequestStatus status, Priority priority, LocalDate from, LocalDate to, String createdBy,
            Pageable pageable);

    PurchaseRequestResponse getRequest(UUID id);

    PurchaseRequestResponse updateRequest(UUID id, UpdatePurchaseRequestRequest request, String actor);

    void cancelRequest(UUID id, String actor);

    PurchaseRequestResponse submitRequest(UUID id, String actor);

    PurchaseRequestResponse approveRequest(UUID id, String actor);

    PurchaseRequestResponse rejectRequest(UUID id, RejectPurchaseRequestRequest request, String actor);

    PurchaseOrderResponse createOrder(CreatePurchaseOrderRequest request, String actor);

    PagedPurchaseOrderResponse searchOrders(String query, String orderNumber, UUID vendorId, UUID branchId,
            PurchaseOrderStatus status, LocalDate from, LocalDate to, Pageable pageable);

    PurchaseOrderResponse getOrder(UUID id);

    PurchaseOrderResponse sendOrder(UUID id, String actor);

    PurchaseOrderResponse cancelOrder(UUID id, String actor);

    GoodsReceiptResponse createReceipt(CreateGoodsReceiptRequest request, String actor);

    GoodsReceiptResponse verifyReceipt(UUID id, String actor);

    InvoiceResponse createInvoice(CreateInvoiceRequest request, String actor);

    InvoiceResponse payInvoice(UUID id, String actor);
}
