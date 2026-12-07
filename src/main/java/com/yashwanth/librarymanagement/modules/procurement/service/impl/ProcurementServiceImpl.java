package com.yashwanth.librarymanagement.modules.procurement.service.impl;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import com.yashwanth.librarymanagement.modules.branch.repository.LibraryBranchRepository;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.CreateGoodsReceiptRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.CreateInvoiceRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.CreatePurchaseOrderRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.CreatePurchaseRequestRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.GoodsReceiptItemRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.InvoiceItemRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.PurchaseOrderItemRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.PurchaseRequestItemRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.RejectPurchaseRequestRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.request.UpdatePurchaseRequestRequest;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.GoodsReceiptResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.InvoiceResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PagedPurchaseOrderResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PagedPurchaseRequestResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PurchaseOrderResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PurchaseRequestResponse;
import com.yashwanth.librarymanagement.modules.procurement.entity.GoodsReceipt;
import com.yashwanth.librarymanagement.modules.procurement.entity.GoodsReceiptItem;
import com.yashwanth.librarymanagement.modules.procurement.entity.GoodsReceiptStatus;
import com.yashwanth.librarymanagement.modules.procurement.entity.Invoice;
import com.yashwanth.librarymanagement.modules.procurement.entity.InvoiceItem;
import com.yashwanth.librarymanagement.modules.procurement.entity.InvoiceStatus;
import com.yashwanth.librarymanagement.modules.procurement.entity.Priority;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrder;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrderItem;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrderStatus;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequest;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestItem;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestStatus;
import com.yashwanth.librarymanagement.modules.procurement.exception.DuplicateProcurementException;
import com.yashwanth.librarymanagement.modules.procurement.exception.InvalidProcurementStateException;
import com.yashwanth.librarymanagement.modules.procurement.exception.ProcurementNotFoundException;
import com.yashwanth.librarymanagement.modules.procurement.mapper.ProcurementMapper;
import com.yashwanth.librarymanagement.modules.procurement.repository.GoodsReceiptRepository;
import com.yashwanth.librarymanagement.modules.procurement.repository.InvoiceRepository;
import com.yashwanth.librarymanagement.modules.procurement.repository.PurchaseOrderItemRepository;
import com.yashwanth.librarymanagement.modules.procurement.repository.PurchaseOrderRepository;
import com.yashwanth.librarymanagement.modules.procurement.repository.PurchaseRequestRepository;
import com.yashwanth.librarymanagement.modules.procurement.service.ProcurementService;
import com.yashwanth.librarymanagement.modules.procurement.specification.PurchaseOrderSpecifications;
import com.yashwanth.librarymanagement.modules.procurement.specification.PurchaseRequestSpecifications;
import com.yashwanth.librarymanagement.modules.procurement.util.ProcurementNumberGenerator;
import com.yashwanth.librarymanagement.modules.procurement.validator.ProcurementValidator;
import com.yashwanth.librarymanagement.modules.vendor.entity.Vendor;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorStatus;
import com.yashwanth.librarymanagement.modules.vendor.repository.VendorRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class ProcurementServiceImpl implements ProcurementService {
    private final PurchaseRequestRepository requestRepository;
    private final PurchaseOrderRepository orderRepository;
    private final PurchaseOrderItemRepository orderItemRepository;
    private final GoodsReceiptRepository receiptRepository;
    private final InvoiceRepository invoiceRepository;
    private final AuthUserRepository userRepository;
    private final LibraryBranchRepository branchRepository;
    private final VendorRepository vendorRepository;
    private final ProcurementMapper mapper;
    private final ProcurementValidator validator;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    public PurchaseRequestResponse createRequest(CreatePurchaseRequestRequest request, String actor) {
        validator.validateExpectedDelivery(request.expectedDeliveryDate());
        AuthUser user = userRepository.findByUsernameIgnoreCase(actor)
                .orElseThrow(() -> new ProcurementNotFoundException("Authenticated user not found"));
        LibraryBranch branch = branchRepository.findById(request.branchId())
                .orElseThrow(() -> new ProcurementNotFoundException("Branch not found"));
        request.items().forEach(item -> detectDuplicate(branch.getId(), item));

        PurchaseRequest purchaseRequest = PurchaseRequest.builder()
                .requestNumber(uniqueRequestNumber())
                .requestedBy(user)
                .branch(branch)
                .justification(request.justification())
                .priority(request.priority())
                .expectedDeliveryDate(request.expectedDeliveryDate())
                .remarks(request.remarks())
                .createdBy(actor)
                .updatedBy(actor)
                .status(PurchaseRequestStatus.DRAFT)
                .build();
        request.items().stream().map(this::toRequestItem).forEach(purchaseRequest::addItem);
        PurchaseRequest saved = requestRepository.save(purchaseRequest);
        publishAudit("PURCHASE_REQUEST_CREATED", "PurchaseRequest", saved.getId(), actor, snapshot(saved), AuditSeverity.MEDIUM);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedPurchaseRequestResponse searchRequests(String query, String requestNumber, UUID branchId,
            PurchaseRequestStatus status, Priority priority, LocalDate from, LocalDate to, String createdBy,
            Pageable pageable) {
        var page = requestRepository.findAll(PurchaseRequestSpecifications.search(query, requestNumber, branchId, status,
                priority, from, to, createdBy), pageable);
        return new PagedPurchaseRequestResponse(page.getContent().stream().map(mapper::toResponse).toList(),
                page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public PurchaseRequestResponse getRequest(UUID id) {
        return mapper.toResponse(findRequest(id));
    }

    @Override
    public PurchaseRequestResponse updateRequest(UUID id, UpdatePurchaseRequestRequest request, String actor) {
        PurchaseRequest existing = findRequest(id);
        validator.requireEditable(existing);
        validator.validateExpectedDelivery(request.expectedDeliveryDate());
        LibraryBranch branch = branchRepository.findById(request.branchId())
                .orElseThrow(() -> new ProcurementNotFoundException("Branch not found"));
        existing.setBranch(branch);
        existing.setJustification(request.justification());
        existing.setPriority(request.priority());
        existing.setExpectedDeliveryDate(request.expectedDeliveryDate());
        existing.setRemarks(request.remarks());
        existing.setUpdatedBy(actor);
        existing.replaceItems(request.items().stream().map(this::toRequestItem).toList());
        PurchaseRequest saved = requestRepository.save(existing);
        publishAudit("PURCHASE_REQUEST_UPDATED", "PurchaseRequest", saved.getId(), actor, snapshot(saved), AuditSeverity.MEDIUM);
        return mapper.toResponse(saved);
    }

    @Override
    public void cancelRequest(UUID id, String actor) {
        PurchaseRequest request = findRequest(id);
        if (request.getStatus() == PurchaseRequestStatus.APPROVED) {
            throw new InvalidProcurementStateException("Approved requests cannot be deleted; cancel related order instead");
        }
        request.setStatus(PurchaseRequestStatus.CANCELLED);
        request.setUpdatedBy(actor);
        publishAudit("PURCHASE_REQUEST_CANCELLED", "PurchaseRequest", request.getId(), actor, snapshot(request), AuditSeverity.HIGH);
    }

    @Override
    public PurchaseRequestResponse submitRequest(UUID id, String actor) {
        PurchaseRequest request = findRequest(id);
        validator.requireEditable(request);
        request.setStatus(PurchaseRequestStatus.SUBMITTED);
        request.setUpdatedBy(actor);
        publishAudit("PURCHASE_REQUEST_SUBMITTED", "PurchaseRequest", id, actor, snapshot(request), AuditSeverity.MEDIUM);
        return mapper.toResponse(request);
    }

    @Override
    public PurchaseRequestResponse approveRequest(UUID id, String actor) {
        PurchaseRequest request = findRequest(id);
        validator.requireSubmitted(request);
        request.setStatus(PurchaseRequestStatus.APPROVED);
        request.setApprovedBy(actor);
        request.setApprovedAt(Instant.now());
        request.setUpdatedBy(actor);
        publishAudit("PURCHASE_REQUEST_APPROVED", "PurchaseRequest", id, actor, snapshot(request), AuditSeverity.HIGH);
        return mapper.toResponse(request);
    }

    @Override
    public PurchaseRequestResponse rejectRequest(UUID id, RejectPurchaseRequestRequest reject, String actor) {
        PurchaseRequest request = findRequest(id);
        validator.requireSubmitted(request);
        request.setStatus(PurchaseRequestStatus.REJECTED);
        request.setRejectionReason(reject.reason());
        request.setUpdatedBy(actor);
        publishAudit("PURCHASE_REQUEST_REJECTED", "PurchaseRequest", id, actor, snapshot(request), AuditSeverity.HIGH);
        return mapper.toResponse(request);
    }

    @Override
    public PurchaseOrderResponse createOrder(CreatePurchaseOrderRequest request, String actor) {
        validator.validateExpectedDelivery(request.expectedDeliveryDate());
        PurchaseRequest purchaseRequest = findRequest(request.purchaseRequestId());
        validator.requireApproved(purchaseRequest);
        if (orderRepository.existsByPurchaseRequestId(purchaseRequest.getId())) {
            throw new DuplicateProcurementException("Purchase order already exists for this purchase request");
        }
        Vendor vendor = vendorRepository.findById(request.vendorId())
                .orElseThrow(() -> new ProcurementNotFoundException("Vendor not found"));
        if (vendor.getStatus() != VendorStatus.ACTIVE) {
            throw new InvalidProcurementStateException("Only active vendors can receive purchase orders");
        }
        Map<UUID, PurchaseRequestItem> approvedItems = purchaseRequest.getItems().stream()
                .collect(Collectors.toMap(PurchaseRequestItem::getId, Function.identity()));
        PurchaseOrder order = PurchaseOrder.builder()
                .orderNumber(uniqueOrderNumber())
                .purchaseRequest(purchaseRequest)
                .vendor(vendor)
                .expectedDeliveryDate(request.expectedDeliveryDate())
                .tax(defaultZero(request.tax()))
                .discount(defaultZero(request.discount()))
                .createdBy(actor)
                .updatedBy(actor)
                .status(PurchaseOrderStatus.CREATED)
                .build();
        request.items().stream().map(item -> toOrderItem(item, approvedItems)).forEach(order::addItem);
        BigDecimal subtotal = order.getItems().stream().map(PurchaseOrderItem::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        order.setSubtotal(subtotal);
        order.setTotalAmount(subtotal.add(order.getTax()).subtract(order.getDiscount()));
        PurchaseOrder saved = orderRepository.save(order);
        publishAudit("PURCHASE_ORDER_CREATED", "PurchaseOrder", saved.getId(), actor, snapshot(saved), AuditSeverity.HIGH);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedPurchaseOrderResponse searchOrders(String query, String orderNumber, UUID vendorId, UUID branchId,
            PurchaseOrderStatus status, LocalDate from, LocalDate to, Pageable pageable) {
        var page = orderRepository.findAll(PurchaseOrderSpecifications.search(query, orderNumber, vendorId, branchId,
                status, from, to), pageable);
        return new PagedPurchaseOrderResponse(page.getContent().stream().map(mapper::toResponse).toList(),
                page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public PurchaseOrderResponse getOrder(UUID id) {
        return mapper.toResponse(findOrder(id));
    }

    @Override
    public PurchaseOrderResponse sendOrder(UUID id, String actor) {
        PurchaseOrder order = findOrder(id);
        if (order.getStatus() != PurchaseOrderStatus.CREATED) {
            throw new InvalidProcurementStateException("Only created purchase orders can be sent");
        }
        order.setStatus(PurchaseOrderStatus.SENT);
        order.setUpdatedBy(actor);
        publishAudit("PURCHASE_ORDER_SENT", "PurchaseOrder", id, actor, snapshot(order), AuditSeverity.HIGH);
        return mapper.toResponse(order);
    }

    @Override
    public PurchaseOrderResponse cancelOrder(UUID id, String actor) {
        PurchaseOrder order = findOrder(id);
        if (order.getItems().stream().anyMatch(item -> item.getReceivedQuantity() > 0)) {
            throw new InvalidProcurementStateException("Purchase order with received goods cannot be cancelled");
        }
        order.setStatus(PurchaseOrderStatus.CANCELLED);
        order.setUpdatedBy(actor);
        publishAudit("PURCHASE_ORDER_CANCELLED", "PurchaseOrder", id, actor, snapshot(order), AuditSeverity.HIGH);
        return mapper.toResponse(order);
    }

    @Override
    public GoodsReceiptResponse createReceipt(CreateGoodsReceiptRequest request, String actor) {
        PurchaseOrder order = findOrder(request.purchaseOrderId());
        validator.requireReceivable(order);
        GoodsReceipt receipt = GoodsReceipt.builder()
                .receiptNumber(uniqueReceiptNumber())
                .purchaseOrder(order)
                .receivedDate(request.receivedDate() == null ? LocalDate.now() : request.receivedDate())
                .receivedBy(actor)
                .remarks(request.remarks())
                .status(GoodsReceiptStatus.RECEIVED)
                .build();
        Map<UUID, PurchaseOrderItem> orderItems = order.getItems().stream()
                .collect(Collectors.toMap(PurchaseOrderItem::getId, Function.identity()));
        for (GoodsReceiptItemRequest itemRequest : request.items()) {
            PurchaseOrderItem orderItem = resolve(orderItems, itemRequest.purchaseOrderItemId());
            int accepted = itemRequest.acceptedQuantity() == null ? itemRequest.receivedQuantity() : itemRequest.acceptedQuantity();
            int rejected = itemRequest.rejectedQuantity() == null ? 0 : itemRequest.rejectedQuantity();
            if (accepted + rejected != itemRequest.receivedQuantity()) {
                throw new InvalidProcurementStateException("Accepted and rejected quantity must equal received quantity");
            }
            validator.validateReceiptQuantity(orderItem, accepted);
            orderItem.setReceivedQuantity(orderItem.getReceivedQuantity() + accepted);
            receipt.addItem(GoodsReceiptItem.builder().purchaseOrderItem(orderItem).receivedQuantity(itemRequest.receivedQuantity())
                    .acceptedQuantity(accepted).rejectedQuantity(rejected).remarks(itemRequest.remarks()).build());
        }
        updateOrderReceiptStatus(order);
        GoodsReceipt saved = receiptRepository.save(receipt);
        publishAudit("GOODS_RECEIPT_CREATED", "GoodsReceipt", saved.getId(), actor, snapshot(saved), AuditSeverity.HIGH);
        return mapper.toResponse(saved);
    }

    @Override
    public GoodsReceiptResponse verifyReceipt(UUID id, String actor) {
        GoodsReceipt receipt = receiptRepository.findById(id)
                .orElseThrow(() -> new ProcurementNotFoundException("Goods receipt not found"));
        receipt.setStatus(GoodsReceiptStatus.VERIFIED);
        receipt.setVerifiedBy(actor);
        receipt.setVerifiedAt(Instant.now());
        publishAudit("GOODS_RECEIPT_VERIFIED", "GoodsReceipt", id, actor, snapshot(receipt), AuditSeverity.HIGH);
        return mapper.toResponse(receipt);
    }

    @Override
    public InvoiceResponse createInvoice(CreateInvoiceRequest request, String actor) {
        PurchaseOrder order = findOrder(request.purchaseOrderId());
        if (order.getStatus() == PurchaseOrderStatus.CANCELLED) {
            throw new InvalidProcurementStateException("Cannot invoice a cancelled purchase order");
        }
        Map<UUID, PurchaseOrderItem> orderItems = order.getItems().stream()
                .collect(Collectors.toMap(PurchaseOrderItem::getId, Function.identity()));
        Invoice invoice = Invoice.builder()
                .invoiceNumber(uniqueInvoiceNumber())
                .purchaseOrder(order)
                .invoiceDate(request.invoiceDate() == null ? LocalDate.now() : request.invoiceDate())
                .dueDate(request.dueDate())
                .recordedBy(actor)
                .status(InvoiceStatus.PENDING)
                .build();
        for (InvoiceItemRequest itemRequest : request.items()) {
            PurchaseOrderItem orderItem = resolve(orderItems, itemRequest.purchaseOrderItemId());
            validator.validateInvoiceQuantity(orderItem, itemRequest.quantity());
            BigDecimal lineTotal = itemRequest.unitPrice().multiply(BigDecimal.valueOf(itemRequest.quantity()));
            orderItem.setInvoicedQuantity(orderItem.getInvoicedQuantity() + itemRequest.quantity());
            invoice.addItem(InvoiceItem.builder().purchaseOrderItem(orderItem).quantity(itemRequest.quantity())
                    .unitPrice(itemRequest.unitPrice()).lineTotal(lineTotal).build());
        }
        invoice.setTotalAmount(invoice.getItems().stream().map(InvoiceItem::getLineTotal).reduce(BigDecimal.ZERO, BigDecimal::add));
        Invoice saved = invoiceRepository.save(invoice);
        publishAudit("PROCUREMENT_INVOICE_RECORDED", "Invoice", saved.getId(), actor, snapshot(saved), AuditSeverity.HIGH);
        return mapper.toResponse(saved);
    }

    @Override
    public InvoiceResponse payInvoice(UUID id, String actor) {
        Invoice invoice = invoiceRepository.findById(id).orElseThrow(() -> new ProcurementNotFoundException("Invoice not found"));
        if (invoice.getStatus() == InvoiceStatus.CANCELLED || invoice.getStatus() == InvoiceStatus.PAID) {
            throw new InvalidProcurementStateException("Invoice cannot be paid in its current state");
        }
        invoice.setStatus(InvoiceStatus.PAID);
        invoice.setPaidBy(actor);
        invoice.setPaidAt(Instant.now());
        publishAudit("PROCUREMENT_INVOICE_PAID", "Invoice", id, actor, snapshot(invoice), AuditSeverity.HIGH);
        return mapper.toResponse(invoice);
    }

    private PurchaseRequest findRequest(UUID id) {
        return requestRepository.findById(id).orElseThrow(() -> new ProcurementNotFoundException("Purchase request not found"));
    }

    private PurchaseOrder findOrder(UUID id) {
        return orderRepository.findById(id).orElseThrow(() -> new ProcurementNotFoundException("Purchase order not found"));
    }

    private PurchaseRequestItem toRequestItem(PurchaseRequestItemRequest item) {
        return PurchaseRequestItem.builder().bookTitle(item.bookTitle()).isbn(normalize(item.isbn())).author(item.author())
                .publisher(item.publisher()).quantity(item.quantity()).estimatedPrice(item.estimatedPrice()).remarks(item.remarks()).build();
    }

    private PurchaseOrderItem toOrderItem(PurchaseOrderItemRequest item, Map<UUID, PurchaseRequestItem> approvedItems) {
        PurchaseRequestItem source = approvedItems.get(item.purchaseRequestItemId());
        if (source == null) {
            throw new InvalidProcurementStateException("Purchase order item must reference an approved purchase request item");
        }
        if (item.quantity() > source.getQuantity()) {
            throw new InvalidProcurementStateException("Purchase order quantity cannot exceed approved quantity");
        }
        BigDecimal lineTotal = item.unitPrice().multiply(BigDecimal.valueOf(item.quantity()));
        return PurchaseOrderItem.builder().bookTitle(source.getBookTitle()).isbn(source.getIsbn()).quantity(item.quantity())
                .unitPrice(item.unitPrice()).lineTotal(lineTotal).receivedQuantity(0).invoicedQuantity(0).build();
    }

    private PurchaseOrderItem resolve(Map<UUID, PurchaseOrderItem> orderItems, UUID id) {
        PurchaseOrderItem item = orderItems.get(id);
        if (item == null) {
            throw new InvalidProcurementStateException("Item does not belong to the purchase order");
        }
        return item;
    }

    private void updateOrderReceiptStatus(PurchaseOrder order) {
        boolean allReceived = order.getItems().stream().allMatch(item -> item.getReceivedQuantity() >= item.getQuantity());
        boolean anyReceived = order.getItems().stream().anyMatch(item -> item.getReceivedQuantity() > 0);
        order.setStatus(allReceived ? PurchaseOrderStatus.RECEIVED : anyReceived ? PurchaseOrderStatus.PARTIALLY_RECEIVED : order.getStatus());
        orderItemRepository.saveAll(order.getItems());
    }

    private void detectDuplicate(UUID branchId, PurchaseRequestItemRequest item) {
        if (requestRepository.existsOpenDuplicate(branchId, normalize(item.isbn()), item.bookTitle())) {
            throw new DuplicateProcurementException("Duplicate open purchase request detected for " + item.bookTitle());
        }
    }

    private BigDecimal defaultZero(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.replace("-", "").trim();
    }

    private String uniqueRequestNumber() {
        String number;
        do {
            number = ProcurementNumberGenerator.requestNumber();
        } while (requestRepository.existsByRequestNumber(number));
        return number;
    }

    private String uniqueOrderNumber() {
        String number;
        do {
            number = ProcurementNumberGenerator.orderNumber();
        } while (orderRepository.existsByOrderNumber(number));
        return number;
    }

    private String uniqueReceiptNumber() {
        String number;
        do {
            number = ProcurementNumberGenerator.receiptNumber();
        } while (receiptRepository.existsByReceiptNumber(number));
        return number;
    }

    private String uniqueInvoiceNumber() {
        String number;
        do {
            number = ProcurementNumberGenerator.invoiceNumber();
        } while (invoiceRepository.existsByInvoiceNumber(number));
        return number;
    }

    private String snapshot(Object value) {
        return "{\"type\":\"" + value.getClass().getSimpleName() + "\"}";
    }

    private void publishAudit(String action, String entityName, UUID entityId, String actor, String newValue, AuditSeverity severity) {
        log.info("Procurement audit event action={} entity={} id={} actor={}", action, entityName, entityId, actor);
        eventPublisher.publishEvent(AuditEvent.builder()
                .eventType(AuditEventType.SYSTEM_EVENT)
                .action(action)
                .moduleName("PROCUREMENT")
                .entityName(entityName)
                .entityId(entityId == null ? null : entityId.toString())
                .newValue(newValue)
                .username(actor)
                .severity(severity)
                .remarks("Procurement workflow event")
                .build());
    }
}
