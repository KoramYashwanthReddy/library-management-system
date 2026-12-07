package com.yashwanth.librarymanagement.modules.procurement.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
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
import com.yashwanth.librarymanagement.modules.procurement.entity.GoodsReceipt;
import com.yashwanth.librarymanagement.modules.procurement.entity.Invoice;
import com.yashwanth.librarymanagement.modules.procurement.entity.InvoiceStatus;
import com.yashwanth.librarymanagement.modules.procurement.entity.Priority;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrder;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrderStatus;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestStatus;
import com.yashwanth.librarymanagement.modules.procurement.repository.GoodsReceiptRepository;
import com.yashwanth.librarymanagement.modules.procurement.repository.InvoiceRepository;
import com.yashwanth.librarymanagement.modules.procurement.service.ProcurementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.HashMap;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/procurement")
@Tag(name = "Procurement", description = "Acquisition and procurement management")
@SecurityRequirement(name = "bearer-jwt")
public class ProcurementController {
    private static final String PROCUREMENT_ROLES = "hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','PROCUREMENT_MANAGER')";

    private final ProcurementService procurementService;
    private final ResponseBuilder responseBuilder;
    private final InvoiceRepository invoiceRepository;
    private final GoodsReceiptRepository receiptRepository;

    @PostMapping("/requests")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Operation(summary = "Create purchase request", description = "Creates a draft purchase request with one or more requested resources.")
    public ApiResponse<PurchaseRequestResponse> createRequest(@Valid @RequestBody CreatePurchaseRequestRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.createRequest(request, actor.getUsername()),
                "Purchase request created", servletRequest.getRequestURI());
    }

    @GetMapping("/requests")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Operation(summary = "Search purchase requests")
    public ApiResponse<PagedPurchaseRequestResponse> searchRequests(@RequestParam(required = false) String query,
            @RequestParam(required = false) String requestNumber,
            @RequestParam(required = false) UUID branchId,
            @RequestParam(required = false) PurchaseRequestStatus status,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            @RequestParam(required = false) String createdBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "requestDate") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.searchRequests(query, requestNumber, branchId, status, priority,
                from, to, createdBy, PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/requests/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Operation(summary = "View purchase request")
    public ApiResponse<PurchaseRequestResponse> getRequest(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.getRequest(id), servletRequest.getRequestURI());
    }

    @PutMapping("/requests/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Operation(summary = "Update purchase request")
    public ApiResponse<PurchaseRequestResponse> updateRequest(@PathVariable UUID id,
            @Valid @RequestBody UpdatePurchaseRequestRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.updateRequest(id, request, actor.getUsername()),
                "Purchase request updated", servletRequest.getRequestURI());
    }

    @DeleteMapping("/requests/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Operation(summary = "Cancel purchase request")
    public ApiResponse<Void> cancelRequest(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        procurementService.cancelRequest(id, actor.getUsername());
        return responseBuilder.success(null, "Purchase request cancelled", servletRequest.getRequestURI());
    }

    @PostMapping("/requests/{id}/submit")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Operation(summary = "Submit purchase request")
    public ApiResponse<PurchaseRequestResponse> submitRequest(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.submitRequest(id, actor.getUsername()),
                "Purchase request submitted", servletRequest.getRequestURI());
    }

    @PostMapping("/requests/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','PROCUREMENT_MANAGER')")
    @Operation(summary = "Approve purchase request")
    public ApiResponse<PurchaseRequestResponse> approveRequest(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.approveRequest(id, actor.getUsername()),
                "Purchase request approved", servletRequest.getRequestURI());
    }

    @PostMapping("/requests/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','PROCUREMENT_MANAGER')")
    @Operation(summary = "Reject purchase request")
    public ApiResponse<PurchaseRequestResponse> rejectRequest(@PathVariable UUID id,
            @Valid @RequestBody RejectPurchaseRequestRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.rejectRequest(id, request, actor.getUsername()),
                "Purchase request rejected", servletRequest.getRequestURI());
    }

    @PostMapping("/orders")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','PROCUREMENT_MANAGER')")
    @Operation(summary = "Create purchase order")
    public ApiResponse<PurchaseOrderResponse> createOrder(@Valid @RequestBody CreatePurchaseOrderRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.createOrder(request, actor.getUsername()),
                "Purchase order created", servletRequest.getRequestURI());
    }

    @GetMapping("/orders")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Operation(summary = "Search purchase orders")
    public ApiResponse<PagedPurchaseOrderResponse> searchOrders(@RequestParam(required = false) String query,
            @RequestParam(required = false) String orderNumber,
            @RequestParam(required = false) UUID vendorId,
            @RequestParam(required = false) UUID branchId,
            @RequestParam(required = false) PurchaseOrderStatus status,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "orderDate") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.searchOrders(query, orderNumber, vendorId, branchId, status,
                from, to, PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/orders/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Operation(summary = "View purchase order")
    public ApiResponse<PurchaseOrderResponse> getOrder(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.getOrder(id), servletRequest.getRequestURI());
    }

    @PostMapping("/orders/{id}/send")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','PROCUREMENT_MANAGER')")
    @Operation(summary = "Send purchase order")
    public ApiResponse<PurchaseOrderResponse> sendOrder(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.sendOrder(id, actor.getUsername()),
                "Purchase order sent", servletRequest.getRequestURI());
    }

    @PostMapping("/orders/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','PROCUREMENT_MANAGER')")
    @Operation(summary = "Cancel purchase order")
    public ApiResponse<PurchaseOrderResponse> cancelOrder(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.cancelOrder(id, actor.getUsername()),
                "Purchase order cancelled", servletRequest.getRequestURI());
    }

    @PostMapping("/receipts")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Operation(summary = "Record goods receipt")
    public ApiResponse<GoodsReceiptResponse> createReceipt(@Valid @RequestBody CreateGoodsReceiptRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.createReceipt(request, actor.getUsername()),
                "Goods receipt recorded", servletRequest.getRequestURI());
    }

    @PostMapping("/receipts/{id}/verify")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','PROCUREMENT_MANAGER')")
    @Operation(summary = "Verify goods receipt")
    public ApiResponse<GoodsReceiptResponse> verifyReceipt(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.verifyReceipt(id, actor.getUsername()),
                "Goods receipt verified", servletRequest.getRequestURI());
    }

    @GetMapping("/receipts")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Transactional(readOnly = true)
    @Operation(summary = "Search goods receipts")
    public ApiResponse<Map<String, Object>> searchReceipts(@RequestParam(required = false) String query,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String vendor,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            HttpServletRequest servletRequest) {
        List<Map<String, Object>> filtered = receiptRepository.findAll(Sort.by(Sort.Direction.DESC, "receivedDate"))
                .stream()
                .filter(receipt -> matchesReceipt(receipt, query, status, vendor))
                .map(this::receiptRecord)
                .toList();
        return responseBuilder.success(page(filtered, page, size), servletRequest.getRequestURI());
    }

    @GetMapping("/receipts/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Transactional(readOnly = true)
    @Operation(summary = "View goods receipt")
    public ApiResponse<Map<String, Object>> getReceipt(@PathVariable UUID id, HttpServletRequest servletRequest) {
        GoodsReceipt receipt = receiptRepository.findById(id)
                .orElseThrow(() -> new com.yashwanth.librarymanagement.modules.procurement.exception.ProcurementNotFoundException("Goods receipt not found"));
        return responseBuilder.success(receiptRecord(receipt), servletRequest.getRequestURI());
    }

    @PostMapping("/invoices")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','PROCUREMENT_MANAGER')")
    @Operation(summary = "Record procurement invoice")
    public ApiResponse<InvoiceResponse> createInvoice(@Valid @RequestBody CreateInvoiceRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.createInvoice(request, actor.getUsername()),
                "Invoice recorded", servletRequest.getRequestURI());
    }

    @PostMapping("/invoices/{id}/pay")
    @PreAuthorize("hasAnyRole('ADMIN','PROCUREMENT_MANAGER')")
    @Operation(summary = "Mark procurement invoice as paid")
    public ApiResponse<InvoiceResponse> payInvoice(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(procurementService.payInvoice(id, actor.getUsername()),
                "Invoice paid", servletRequest.getRequestURI());
    }

    @GetMapping("/invoices")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Transactional(readOnly = true)
    @Operation(summary = "Search procurement invoices")
    public ApiResponse<Map<String, Object>> searchInvoices(@RequestParam(required = false) String query,
            @RequestParam(required = false) InvoiceStatus status,
            @RequestParam(required = false) String vendor,
            @RequestParam(required = false) String department,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            HttpServletRequest servletRequest) {
        List<Map<String, Object>> filtered = invoiceRepository.findAll(Sort.by(Sort.Direction.DESC, "invoiceDate"))
                .stream()
                .filter(invoice -> matchesInvoice(invoice, query, status, vendor, department))
                .map(this::invoiceRecord)
                .toList();
        return responseBuilder.success(page(filtered, page, size), servletRequest.getRequestURI());
    }

    @GetMapping("/invoices/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    @Transactional(readOnly = true)
    @Operation(summary = "View procurement invoice")
    public ApiResponse<Map<String, Object>> getInvoice(@PathVariable UUID id, HttpServletRequest servletRequest) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new com.yashwanth.librarymanagement.modules.procurement.exception.ProcurementNotFoundException("Invoice not found"));
        return responseBuilder.success(invoiceRecord(invoice), servletRequest.getRequestURI());
    }

    private Map<String, Object> page(List<Map<String, Object>> rows, int page, int size) {
        int normalizedSize = Math.max(1, size);
        int normalizedPage = Math.max(0, page);
        int from = Math.min(normalizedPage * normalizedSize, rows.size());
        int to = Math.min(from + normalizedSize, rows.size());
        int totalPages = rows.isEmpty() ? 0 : (int) Math.ceil((double) rows.size() / normalizedSize);
        return Map.of(
                "content", rows.subList(from, to),
                "page", normalizedPage,
                "size", normalizedSize,
                "totalElements", rows.size(),
                "totalPages", totalPages,
                "last", normalizedPage >= Math.max(0, totalPages - 1));
    }

    private boolean matchesInvoice(Invoice invoice, String query, InvoiceStatus status, String vendor, String department) {
        PurchaseOrder order = invoice.getPurchaseOrder();
        String vendorName = order.getVendor().getVendorName();
        String branchName = order.getPurchaseRequest().getBranch().getBranchName();
        String haystack = String.join(" ", safe(invoice.getInvoiceNumber()), safe(order.getOrderNumber()),
                safe(vendorName), safe(order.getVendor().getGstNumber()), safe(branchName)).toLowerCase(Locale.ROOT);
        return (query == null || query.isBlank() || haystack.contains(query.toLowerCase(Locale.ROOT)))
                && (status == null || invoice.getStatus() == status)
                && (vendor == null || vendor.isBlank() || vendorName.equalsIgnoreCase(vendor))
                && (department == null || department.isBlank() || branchName.equalsIgnoreCase(department));
    }

    private Map<String, Object> invoiceRecord(Invoice invoice) {
        PurchaseOrder order = invoice.getPurchaseOrder();
        BigDecimal total = invoice.getTotalAmount() == null ? BigDecimal.ZERO : invoice.getTotalAmount();
        BigDecimal paid = invoice.getStatus() == InvoiceStatus.PAID ? total : BigDecimal.ZERO;
        Map<String, Object> record = new HashMap<>();
        record.put("id", invoice.getId());
        record.put("invoiceNumber", safe(invoice.getInvoiceNumber()));
        record.put("purchaseOrderId", order.getId());
        record.put("purchaseOrderNumber", safe(order.getOrderNumber()));
        record.put("vendorName", safe(order.getVendor().getVendorName()));
        record.put("gstin", safe(order.getVendor().getGstNumber()));
        record.put("department", safe(order.getPurchaseRequest().getBranch().getBranchName()));
        record.put("invoiceDate", invoice.getInvoiceDate());
        record.put("dueDate", invoice.getDueDate());
        record.put("invoiceAmount", total);
        record.put("paidAmount", paid);
        record.put("balanceAmount", total.subtract(paid).max(BigDecimal.ZERO));
        record.put("status", invoice.getStatus());
        return record;
    }

    private boolean matchesReceipt(GoodsReceipt receipt, String query, String status, String vendor) {
        PurchaseOrder order = receipt.getPurchaseOrder();
        String vendorName = order.getVendor().getVendorName();
        String haystack = String.join(" ", safe(receipt.getReceiptNumber()), safe(order.getOrderNumber()), safe(vendorName),
                safe(order.getVendor().getGstNumber()), safe(order.getPurchaseRequest().getBranch().getBranchName()))
                .toLowerCase(Locale.ROOT);
        return (query == null || query.isBlank() || haystack.contains(query.toLowerCase(Locale.ROOT)))
                && (status == null || status.isBlank() || receipt.getStatus().name().equalsIgnoreCase(status))
                && (vendor == null || vendor.isBlank() || vendorName.equalsIgnoreCase(vendor));
    }

    private Map<String, Object> receiptRecord(GoodsReceipt receipt) {
        PurchaseOrder order = receipt.getPurchaseOrder();
        int totalItems = receipt.getItems().size();
        int receivedQty = receipt.getItems().stream().mapToInt(item -> item.getReceivedQuantity() == null ? 0 : item.getReceivedQuantity()).sum();
        int acceptedQty = receipt.getItems().stream().mapToInt(item -> item.getAcceptedQuantity() == null ? 0 : item.getAcceptedQuantity()).sum();
        BigDecimal receivedValue = receipt.getItems().stream()
                .map(item -> item.getPurchaseOrderItem().getUnitPrice().multiply(BigDecimal.valueOf(item.getAcceptedQuantity() == null ? 0 : item.getAcceptedQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, Object> record = new HashMap<>();
        record.put("id", receipt.getId());
        record.put("grnNumber", safe(receipt.getReceiptNumber()));
        record.put("poNumber", safe(order.getOrderNumber()));
        record.put("purchaseOrderId", order.getId());
        record.put("vendorName", safe(order.getVendor().getVendorName()));
        record.put("gstin", safe(order.getVendor().getGstNumber()));
        record.put("department", safe(order.getPurchaseRequest().getBranch().getBranchName()));
        record.put("receiptDate", receipt.getReceivedDate());
        record.put("status", receipt.getStatus());
        record.put("totalItems", totalItems);
        record.put("receivedItems", totalItems);
        record.put("receivedQty", receivedQty);
        record.put("acceptedQty", acceptedQty);
        record.put("receivedValue", receivedValue);
        record.put("receivedBy", safe(receipt.getReceivedBy()));
        record.put("verifiedBy", safe(receipt.getVerifiedBy()));
        record.put("remarks", safe(receipt.getRemarks()));
        return record;
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }
}
