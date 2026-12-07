package com.yashwanth.librarymanagement.modules.vendor.validator;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.yashwanth.librarymanagement.modules.vendor.dto.request.VendorContractRequest;
import com.yashwanth.librarymanagement.modules.vendor.exception.InvalidVendorException;
import com.yashwanth.librarymanagement.modules.vendor.repository.VendorContractRepository;
import com.yashwanth.librarymanagement.modules.vendor.repository.VendorRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class VendorValidatorTests {
    private final VendorRepository vendorRepository = mock(VendorRepository.class);
    private final VendorContractRepository contractRepository = mock(VendorContractRepository.class);
    private final VendorValidator validator = new VendorValidator(vendorRepository, contractRepository);

    @Test
    void contractEndDateCannotPrecedeStartDate() {
        VendorContractRequest request = new VendorContractRequest("C-1", LocalDate.now().plusDays(10),
                LocalDate.now(), null, BigDecimal.TEN, "INR", null, null);

        assertThrows(InvalidVendorException.class, () -> validator.validateContract(UUID.randomUUID(), request, null));
    }

    @Test
    void overlappingContractsAreRejected() {
        when(contractRepository.overlaps(any(), any(), any(), any())).thenReturn(true);
        VendorContractRequest request = new VendorContractRequest("C-1", LocalDate.now(),
                LocalDate.now().plusDays(10), null, BigDecimal.TEN, "INR", null, null);

        assertThrows(InvalidVendorException.class, () -> validator.validateContract(UUID.randomUUID(), request, null));
    }

    @Test
    void nonOverlappingContractIsAccepted() {
        when(contractRepository.overlaps(any(), any(), any(), any())).thenReturn(false);
        VendorContractRequest request = new VendorContractRequest("C-1", LocalDate.now(),
                LocalDate.now().plusDays(10), null, BigDecimal.TEN, "INR", null, null);

        assertDoesNotThrow(() -> validator.validateContract(UUID.randomUUID(), request, null));
    }
}
