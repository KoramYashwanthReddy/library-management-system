package com.yashwanth.librarymanagement.modules.vendor.service;

import com.yashwanth.librarymanagement.modules.vendor.dto.request.CreateVendorRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.request.UpdateVendorRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.request.VendorContactRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.request.VendorContractRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.request.VendorDocumentRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.request.VendorPerformanceRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.PagedVendorResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorContactResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorContractResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorDocumentResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorPerformanceResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorResponse;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorStatus;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorType;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface VendorService {
    VendorResponse create(CreateVendorRequest request, String actor);
    PagedVendorResponse search(String query, VendorStatus status, VendorType vendorType, Boolean preferredVendor,
            UUID branchId, UUID categoryId, String country, String city, BigDecimal minRating, Pageable pageable);
    VendorResponse get(UUID id);
    VendorResponse update(UUID id, UpdateVendorRequest request, String actor);
    void delete(UUID id, String actor);
    VendorResponse activate(UUID id, String actor);
    VendorResponse deactivate(UUID id, String actor);
    VendorResponse blacklist(UUID id, String actor);
    VendorResponse suspend(UUID id, String actor);
    VendorContactResponse addContact(UUID vendorId, VendorContactRequest request, String actor);
    List<VendorContactResponse> contacts(UUID vendorId);
    void deleteContact(UUID contactId, String actor);
    VendorContractResponse addContract(UUID vendorId, VendorContractRequest request, String actor);
    List<VendorContractResponse> contracts(UUID vendorId);
    VendorContractResponse renewContract(UUID contractId, VendorContractRequest request, String actor);
    VendorContractResponse terminateContract(UUID contractId, String actor);
    VendorDocumentResponse addDocument(UUID vendorId, VendorDocumentRequest request, String actor);
    List<VendorDocumentResponse> documents(UUID vendorId);
    void deleteDocument(UUID documentId, String actor);
    VendorPerformanceResponse evaluate(UUID vendorId, VendorPerformanceRequest request, String actor);
    List<VendorPerformanceResponse> performanceHistory(UUID vendorId);
}
