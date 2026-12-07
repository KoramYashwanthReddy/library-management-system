package com.yashwanth.librarymanagement.modules.vendor.validator;

import com.yashwanth.librarymanagement.modules.vendor.dto.request.VendorContractRequest;
import com.yashwanth.librarymanagement.modules.vendor.exception.DuplicateVendorException;
import com.yashwanth.librarymanagement.modules.vendor.exception.InvalidVendorException;
import com.yashwanth.librarymanagement.modules.vendor.repository.VendorContractRepository;
import com.yashwanth.librarymanagement.modules.vendor.repository.VendorRepository;
import java.math.BigDecimal;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class VendorValidator {
    private final VendorRepository vendorRepository;
    private final VendorContractRepository contractRepository;

    public void validateUnique(String code, String email, String gst, String pan) {
        if (code != null && !code.isBlank() && vendorRepository.existsByVendorCodeIgnoreCase(code)) {
            throw new DuplicateVendorException("Vendor code already exists");
        }
        if (email != null && !email.isBlank() && vendorRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateVendorException("Vendor email already exists");
        }
        if (gst != null && !gst.isBlank() && vendorRepository.existsByGstNumberIgnoreCase(gst)) {
            throw new DuplicateVendorException("Vendor GST number already exists");
        }
        if (pan != null && !pan.isBlank() && vendorRepository.existsByPanNumberIgnoreCase(pan)) {
            throw new DuplicateVendorException("Vendor PAN number already exists");
        }
    }

    public void validateContract(UUID vendorId, VendorContractRequest request, UUID excludeId) {
        if (request.endDate().isBefore(request.startDate())) {
            throw new InvalidVendorException("Contract end date must be on or after start date");
        }
        if (request.renewalDate() != null && request.renewalDate().isAfter(request.endDate())) {
            throw new InvalidVendorException("Contract renewal date must be on or before end date");
        }
        if (request.contractValue().compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidVendorException("Contract value must be greater than zero");
        }
        if (contractRepository.overlaps(vendorId, request.startDate(), request.endDate(), excludeId)) {
            throw new InvalidVendorException("Vendor contracts must not overlap");
        }
    }
}
