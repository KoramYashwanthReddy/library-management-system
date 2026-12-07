package com.yashwanth.librarymanagement.modules.procurement.validator;

import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrder;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrderItem;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrderStatus;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequest;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestStatus;
import com.yashwanth.librarymanagement.modules.procurement.exception.InvalidProcurementStateException;
import java.time.LocalDate;
import org.springframework.stereotype.Component;

@Component
public class ProcurementValidator {
    public void requireEditable(PurchaseRequest request) {
        if (request.getStatus() != PurchaseRequestStatus.DRAFT) {
            throw new InvalidProcurementStateException("Only draft purchase requests can be updated");
        }
    }

    public void requireSubmitted(PurchaseRequest request) {
        if (request.getStatus() != PurchaseRequestStatus.SUBMITTED) {
            throw new InvalidProcurementStateException("Only submitted purchase requests can be approved or rejected");
        }
    }

    public void requireApproved(PurchaseRequest request) {
        if (request.getStatus() != PurchaseRequestStatus.APPROVED) {
            throw new InvalidProcurementStateException("Purchase request must be approved before creating a purchase order");
        }
    }

    public void requireReceivable(PurchaseOrder order) {
        if (order.getStatus() == PurchaseOrderStatus.CANCELLED || order.getStatus() == PurchaseOrderStatus.RECEIVED) {
            throw new InvalidProcurementStateException("Purchase order is not receivable in its current state");
        }
    }

    public void validateExpectedDelivery(LocalDate expectedDeliveryDate) {
        if (expectedDeliveryDate != null && expectedDeliveryDate.isBefore(LocalDate.now())) {
            throw new InvalidProcurementStateException("Expected delivery date must be today or in the future");
        }
    }

    public void validateReceiptQuantity(PurchaseOrderItem item, int acceptedQuantity) {
        int remaining = item.getQuantity() - item.getReceivedQuantity();
        if (acceptedQuantity > remaining) {
            throw new InvalidProcurementStateException("Receipt quantity exceeds outstanding purchase order quantity");
        }
    }

    public void validateInvoiceQuantity(PurchaseOrderItem item, int quantity) {
        int invoiceable = item.getReceivedQuantity() - item.getInvoicedQuantity();
        if (quantity > invoiceable) {
            throw new InvalidProcurementStateException("Invoice quantity exceeds received uninvoiced quantity");
        }
    }
}
