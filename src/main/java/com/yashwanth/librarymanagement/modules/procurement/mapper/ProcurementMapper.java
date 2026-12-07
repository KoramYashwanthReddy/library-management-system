package com.yashwanth.librarymanagement.modules.procurement.mapper;

import com.yashwanth.librarymanagement.modules.procurement.dto.response.GoodsReceiptItemResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.GoodsReceiptResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.InvoiceItemResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.InvoiceResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PurchaseOrderItemResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PurchaseOrderResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PurchaseRequestItemResponse;
import com.yashwanth.librarymanagement.modules.procurement.dto.response.PurchaseRequestResponse;
import com.yashwanth.librarymanagement.modules.procurement.entity.GoodsReceipt;
import com.yashwanth.librarymanagement.modules.procurement.entity.GoodsReceiptItem;
import com.yashwanth.librarymanagement.modules.procurement.entity.Invoice;
import com.yashwanth.librarymanagement.modules.procurement.entity.InvoiceItem;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrder;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrderItem;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequest;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestItem;
import java.util.Comparator;
import org.springframework.stereotype.Component;

@Component
public class ProcurementMapper {
    public PurchaseRequestResponse toResponse(PurchaseRequest request) {
        return new PurchaseRequestResponse(request.getId(), request.getRequestNumber(), request.getRequestedBy().getId(),
                request.getRequestedBy().getUsername(), request.getBranch().getId(), request.getBranch().getBranchName(),
                request.getRequestDate(), request.getJustification(), request.getPriority(), request.getStatus(),
                request.getExpectedDeliveryDate(), request.getRemarks(), request.getApprovedBy(), request.getApprovedAt(),
                request.getRejectionReason(), request.getCreatedAt(), request.getUpdatedAt(),
                request.getItems().stream().sorted(Comparator.comparing(PurchaseRequestItem::getBookTitle))
                        .map(this::toResponse).toList());
    }

    public PurchaseRequestItemResponse toResponse(PurchaseRequestItem item) {
        return new PurchaseRequestItemResponse(item.getId(), item.getBookTitle(), item.getIsbn(), item.getAuthor(),
                item.getPublisher(), item.getQuantity(), item.getEstimatedPrice(), item.getRemarks());
    }

    public PurchaseOrderResponse toResponse(PurchaseOrder order) {
        return new PurchaseOrderResponse(order.getId(), order.getOrderNumber(), order.getPurchaseRequest().getId(),
                order.getPurchaseRequest().getRequestNumber(), order.getVendor().getId(), order.getVendor().getVendorName(),
                order.getOrderDate(), order.getExpectedDeliveryDate(), order.getSubtotal(), order.getTax(),
                order.getDiscount(), order.getTotalAmount(), order.getStatus(), order.getCreatedAt(), order.getUpdatedAt(),
                order.getItems().stream().sorted(Comparator.comparing(PurchaseOrderItem::getBookTitle))
                        .map(this::toResponse).toList());
    }

    public PurchaseOrderItemResponse toResponse(PurchaseOrderItem item) {
        return new PurchaseOrderItemResponse(item.getId(), item.getBookTitle(), item.getIsbn(), item.getQuantity(),
                item.getUnitPrice(), item.getLineTotal(), item.getReceivedQuantity(), item.getInvoicedQuantity());
    }

    public GoodsReceiptResponse toResponse(GoodsReceipt receipt) {
        return new GoodsReceiptResponse(receipt.getId(), receipt.getReceiptNumber(), receipt.getPurchaseOrder().getId(),
                receipt.getPurchaseOrder().getOrderNumber(), receipt.getReceivedDate(), receipt.getStatus(),
                receipt.getReceivedBy(), receipt.getVerifiedBy(), receipt.getVerifiedAt(), receipt.getRemarks(),
                receipt.getItems().stream().map(this::toResponse).toList());
    }

    public GoodsReceiptItemResponse toResponse(GoodsReceiptItem item) {
        return new GoodsReceiptItemResponse(item.getId(), item.getPurchaseOrderItem().getId(),
                item.getPurchaseOrderItem().getBookTitle(), item.getReceivedQuantity(), item.getAcceptedQuantity(),
                item.getRejectedQuantity(), item.getRemarks());
    }

    public InvoiceResponse toResponse(Invoice invoice) {
        return new InvoiceResponse(invoice.getId(), invoice.getInvoiceNumber(), invoice.getPurchaseOrder().getId(),
                invoice.getPurchaseOrder().getOrderNumber(), invoice.getInvoiceDate(), invoice.getDueDate(),
                invoice.getTotalAmount(), invoice.getStatus(), invoice.getRecordedBy(), invoice.getPaidBy(),
                invoice.getPaidAt(), invoice.getItems().stream().map(this::toResponse).toList());
    }

    public InvoiceItemResponse toResponse(InvoiceItem item) {
        return new InvoiceItemResponse(item.getId(), item.getPurchaseOrderItem().getId(),
                item.getPurchaseOrderItem().getBookTitle(), item.getQuantity(), item.getUnitPrice(), item.getLineTotal());
    }
}
