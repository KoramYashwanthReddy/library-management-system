package com.yashwanth.librarymanagement.modules.vendor.mapper;

import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorContactResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorContractResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorDocumentResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorPerformanceResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorResponse;
import com.yashwanth.librarymanagement.modules.vendor.entity.Vendor;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorContact;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorContract;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorDocument;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorPerformance;
import org.springframework.stereotype.Component;

@Component
public class VendorMapper {
    public VendorResponse toResponse(Vendor vendor) {
        return new VendorResponse(vendor.getId(), vendor.getVendorCode(), vendor.getVendorName(), vendor.getLegalName(),
                vendor.getVendorType(), vendor.getGstNumber(), vendor.getPanNumber(), vendor.getEmail(), vendor.getPhone(),
                vendor.getWebsite(), vendor.getRegistrationNumber(), vendor.getStatus(), vendor.getRating(),
                vendor.isPreferredVendor(), vendor.getBranch() == null ? null : vendor.getBranch().getId(),
                vendor.getBranch() == null ? null : vendor.getBranch().getBranchName(),
                vendor.getCategory() == null ? null : vendor.getCategory().getId(),
                vendor.getCategory() == null ? null : vendor.getCategory().getName(), vendor.getCreatedAt(), vendor.getUpdatedAt());
    }

    public VendorContactResponse toResponse(VendorContact contact) {
        return new VendorContactResponse(contact.getId(), contact.getName(), contact.getDesignation(), contact.getEmail(),
                contact.getPhone(), contact.getMobile(), contact.isPrimaryContact());
    }

    public VendorContractResponse toResponse(VendorContract contract) {
        return new VendorContractResponse(contract.getId(), contract.getContractNumber(), contract.getStartDate(),
                contract.getEndDate(), contract.getRenewalDate(), contract.getContractValue(), contract.getCurrency(),
                contract.getStatus(), contract.getRemarks());
    }

    public VendorDocumentResponse toResponse(VendorDocument document) {
        return new VendorDocumentResponse(document.getId(), document.getDocumentName(), document.getDocumentType(),
                document.getStoragePath(), document.getUploadedDate(), document.getExpiryDate());
    }

    public VendorPerformanceResponse toResponse(VendorPerformance performance) {
        return new VendorPerformanceResponse(performance.getId(), performance.getQualityRating(), performance.getDeliveryRating(),
                performance.getPricingRating(), performance.getSupportRating(), performance.getOverallRating(),
                performance.getLastEvaluationDate(), performance.getRemarks());
    }
}
