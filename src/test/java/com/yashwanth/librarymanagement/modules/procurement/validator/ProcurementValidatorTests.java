package com.yashwanth.librarymanagement.modules.procurement.validator;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrderItem;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequest;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestStatus;
import com.yashwanth.librarymanagement.modules.procurement.exception.InvalidProcurementStateException;
import org.junit.jupiter.api.Test;

class ProcurementValidatorTests {
    private final ProcurementValidator validator = new ProcurementValidator();

    @Test
    void requireApprovedRejectsSubmittedRequest() {
        PurchaseRequest request = PurchaseRequest.builder().status(PurchaseRequestStatus.SUBMITTED).build();

        assertThrows(InvalidProcurementStateException.class, () -> validator.requireApproved(request));
    }

    @Test
    void receiptQuantityCannotExceedOutstandingQuantity() {
        PurchaseOrderItem item = PurchaseOrderItem.builder().quantity(10).receivedQuantity(8).build();

        assertThrows(InvalidProcurementStateException.class, () -> validator.validateReceiptQuantity(item, 3));
    }

    @Test
    void receiptQuantityAllowsRemainingQuantity() {
        PurchaseOrderItem item = PurchaseOrderItem.builder().quantity(10).receivedQuantity(8).build();

        assertDoesNotThrow(() -> validator.validateReceiptQuantity(item, 2));
    }

    @Test
    void invoiceQuantityCannotExceedReceivedUninvoicedQuantity() {
        PurchaseOrderItem item = PurchaseOrderItem.builder().quantity(10).receivedQuantity(7).invoicedQuantity(5).build();

        assertThrows(InvalidProcurementStateException.class, () -> validator.validateInvoiceQuantity(item, 3));
    }
}
