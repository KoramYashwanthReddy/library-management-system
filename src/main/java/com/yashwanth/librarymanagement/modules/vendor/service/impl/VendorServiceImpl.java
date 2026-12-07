package com.yashwanth.librarymanagement.modules.vendor.service.impl;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import com.yashwanth.librarymanagement.modules.branch.repository.LibraryBranchRepository;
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
import com.yashwanth.librarymanagement.modules.vendor.entity.ContractStatus;
import com.yashwanth.librarymanagement.modules.vendor.entity.Vendor;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorCategory;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorContact;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorContract;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorDocument;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorPerformance;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorStatus;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorType;
import com.yashwanth.librarymanagement.modules.vendor.exception.VendorNotFoundException;
import com.yashwanth.librarymanagement.modules.vendor.mapper.VendorMapper;
import com.yashwanth.librarymanagement.modules.vendor.repository.VendorCategoryRepository;
import com.yashwanth.librarymanagement.modules.vendor.repository.VendorContactRepository;
import com.yashwanth.librarymanagement.modules.vendor.repository.VendorContractRepository;
import com.yashwanth.librarymanagement.modules.vendor.repository.VendorDocumentRepository;
import com.yashwanth.librarymanagement.modules.vendor.repository.VendorPerformanceRepository;
import com.yashwanth.librarymanagement.modules.vendor.repository.VendorRepository;
import com.yashwanth.librarymanagement.modules.vendor.service.VendorService;
import com.yashwanth.librarymanagement.modules.vendor.specification.VendorSpecifications;
import com.yashwanth.librarymanagement.modules.vendor.util.VendorCodeGenerator;
import com.yashwanth.librarymanagement.modules.vendor.validator.VendorValidator;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class VendorServiceImpl implements VendorService {
    private final VendorRepository vendorRepository;
    private final VendorCategoryRepository categoryRepository;
    private final VendorContactRepository contactRepository;
    private final VendorContractRepository contractRepository;
    private final VendorDocumentRepository documentRepository;
    private final VendorPerformanceRepository performanceRepository;
    private final LibraryBranchRepository branchRepository;
    private final VendorValidator validator;
    private final VendorMapper mapper;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    public VendorResponse create(CreateVendorRequest request, String actor) {
        String code = request.vendorCode() == null || request.vendorCode().isBlank() ? uniqueCode() : request.vendorCode();
        validator.validateUnique(code, request.email(), request.gstNumber(), request.panNumber());
        Vendor vendor = Vendor.builder().vendorCode(code).vendorName(request.vendorName()).legalName(request.legalName())
                .vendorType(request.vendorType()).taxIdentificationNumber(request.taxIdentificationNumber())
                .gstNumber(blankToNull(request.gstNumber())).panNumber(blankToNull(request.panNumber())).email(blankToNull(request.email()))
                .phone(request.phone()).website(request.website()).registrationNumber(request.registrationNumber())
                .preferredVendor(request.preferredVendor()).branch(resolveBranch(request.branchId()))
                .category(resolveCategory(request.categoryId())).status(VendorStatus.PENDING_APPROVAL)
                .createdBy(actor).updatedBy(actor).build();
        Vendor saved = vendorRepository.save(vendor);
        audit("VENDOR_CREATED", saved.getId(), actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedVendorResponse search(String query, VendorStatus status, VendorType vendorType, Boolean preferredVendor,
            UUID branchId, UUID categoryId, String country, String city, BigDecimal minRating, Pageable pageable) {
        var page = vendorRepository.findAll(VendorSpecifications.search(query, status, vendorType, preferredVendor,
                branchId, categoryId, country, city, minRating), pageable);
        return new PagedVendorResponse(page.getContent().stream().map(mapper::toResponse).toList(), page.getNumber(),
                page.getSize(), page.getTotalElements(), page.getTotalPages(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public VendorResponse get(UUID id) {
        return mapper.toResponse(findVendor(id));
    }

    @Override
    public VendorResponse update(UUID id, UpdateVendorRequest request, String actor) {
        Vendor vendor = findVendor(id);
        vendor.setVendorName(request.vendorName());
        vendor.setLegalName(request.legalName());
        vendor.setVendorType(request.vendorType());
        vendor.setTaxIdentificationNumber(request.taxIdentificationNumber());
        vendor.setGstNumber(blankToNull(request.gstNumber()));
        vendor.setPanNumber(blankToNull(request.panNumber()));
        vendor.setEmail(blankToNull(request.email()));
        vendor.setPhone(request.phone());
        vendor.setWebsite(request.website());
        vendor.setRegistrationNumber(request.registrationNumber());
        vendor.setPreferredVendor(request.preferredVendor());
        vendor.setBranch(resolveBranch(request.branchId()));
        vendor.setCategory(resolveCategory(request.categoryId()));
        vendor.setUpdatedBy(actor);
        audit("VENDOR_UPDATED", id, actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(vendor);
    }

    @Override
    public void delete(UUID id, String actor) {
        Vendor vendor = findVendor(id);
        vendor.setStatus(VendorStatus.INACTIVE);
        vendor.setUpdatedBy(actor);
        audit("VENDOR_DELETED", id, actor, AuditSeverity.HIGH);
    }

    @Override public VendorResponse activate(UUID id, String actor) { return status(id, VendorStatus.ACTIVE, "VENDOR_ACTIVATED", actor); }
    @Override public VendorResponse deactivate(UUID id, String actor) { return status(id, VendorStatus.INACTIVE, "VENDOR_DEACTIVATED", actor); }
    @Override public VendorResponse blacklist(UUID id, String actor) { return status(id, VendorStatus.BLACKLISTED, "VENDOR_BLACKLISTED", actor); }
    @Override public VendorResponse suspend(UUID id, String actor) { return status(id, VendorStatus.SUSPENDED, "VENDOR_SUSPENDED", actor); }

    @Override
    public VendorContactResponse addContact(UUID vendorId, VendorContactRequest request, String actor) {
        Vendor vendor = findVendor(vendorId);
        VendorContact contact = contactRepository.save(VendorContact.builder().vendor(vendor).name(request.name())
                .designation(request.designation()).email(request.email()).phone(request.phone()).mobile(request.mobile())
                .primaryContact(request.primaryContact()).build());
        audit("VENDOR_CONTACT_CREATED", vendorId, actor, AuditSeverity.LOW);
        return mapper.toResponse(contact);
    }

    @Override @Transactional(readOnly = true)
    public List<VendorContactResponse> contacts(UUID vendorId) { return contactRepository.findByVendorId(vendorId).stream().map(mapper::toResponse).toList(); }

    @Override
    public void deleteContact(UUID contactId, String actor) {
        VendorContact contact = contactRepository.findById(contactId).orElseThrow(() -> new VendorNotFoundException("Vendor contact not found"));
        contactRepository.delete(contact);
        audit("VENDOR_CONTACT_DELETED", contact.getVendor().getId(), actor, AuditSeverity.LOW);
    }

    @Override
    public VendorContractResponse addContract(UUID vendorId, VendorContractRequest request, String actor) {
        Vendor vendor = findVendor(vendorId);
        validator.validateContract(vendorId, request, null);
        VendorContract contract = contractRepository.save(toContract(vendor, request));
        audit("VENDOR_CONTRACT_CREATED", vendorId, actor, AuditSeverity.HIGH);
        return mapper.toResponse(contract);
    }

    @Override @Transactional(readOnly = true)
    public List<VendorContractResponse> contracts(UUID vendorId) { return contractRepository.findByVendorId(vendorId).stream().map(mapper::toResponse).toList(); }

    @Override
    public VendorContractResponse renewContract(UUID contractId, VendorContractRequest request, String actor) {
        VendorContract contract = contractRepository.findById(contractId).orElseThrow(() -> new VendorNotFoundException("Vendor contract not found"));
        validator.validateContract(contract.getVendor().getId(), request, contractId);
        contract.setStartDate(request.startDate());
        contract.setEndDate(request.endDate());
        contract.setRenewalDate(request.renewalDate());
        contract.setContractValue(request.contractValue());
        contract.setCurrency(request.currency());
        contract.setStatus(ContractStatus.ACTIVE);
        contract.setRemarks(request.remarks());
        audit("VENDOR_CONTRACT_RENEWED", contract.getVendor().getId(), actor, AuditSeverity.HIGH);
        return mapper.toResponse(contract);
    }

    @Override
    public VendorContractResponse terminateContract(UUID contractId, String actor) {
        VendorContract contract = contractRepository.findById(contractId).orElseThrow(() -> new VendorNotFoundException("Vendor contract not found"));
        contract.setStatus(ContractStatus.TERMINATED);
        audit("VENDOR_CONTRACT_TERMINATED", contract.getVendor().getId(), actor, AuditSeverity.HIGH);
        return mapper.toResponse(contract);
    }

    @Override
    public VendorDocumentResponse addDocument(UUID vendorId, VendorDocumentRequest request, String actor) {
        VendorDocument document = documentRepository.save(VendorDocument.builder().vendor(findVendor(vendorId))
                .documentName(request.documentName()).documentType(request.documentType()).storagePath(request.storagePath())
                .expiryDate(request.expiryDate()).build());
        audit("VENDOR_DOCUMENT_UPLOADED", vendorId, actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(document);
    }

    @Override @Transactional(readOnly = true)
    public List<VendorDocumentResponse> documents(UUID vendorId) { return documentRepository.findByVendorId(vendorId).stream().map(mapper::toResponse).toList(); }

    @Override
    public void deleteDocument(UUID documentId, String actor) {
        VendorDocument document = documentRepository.findById(documentId).orElseThrow(() -> new VendorNotFoundException("Vendor document not found"));
        documentRepository.delete(document);
        audit("VENDOR_DOCUMENT_DELETED", document.getVendor().getId(), actor, AuditSeverity.MEDIUM);
    }

    @Override
    public VendorPerformanceResponse evaluate(UUID vendorId, VendorPerformanceRequest request, String actor) {
        Vendor vendor = findVendor(vendorId);
        BigDecimal overall = request.qualityRating().add(request.deliveryRating()).add(request.pricingRating())
                .add(request.supportRating()).divide(BigDecimal.valueOf(4), 2, RoundingMode.HALF_UP);
        VendorPerformance performance = performanceRepository.save(VendorPerformance.builder().vendor(vendor)
                .qualityRating(request.qualityRating()).deliveryRating(request.deliveryRating()).pricingRating(request.pricingRating())
                .supportRating(request.supportRating()).overallRating(overall).remarks(request.remarks()).build());
        vendor.setRating(overall);
        audit("VENDOR_PERFORMANCE_UPDATED", vendorId, actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(performance);
    }

    @Override @Transactional(readOnly = true)
    public List<VendorPerformanceResponse> performanceHistory(UUID vendorId) {
        return performanceRepository.findByVendorIdOrderByLastEvaluationDateDesc(vendorId).stream().map(mapper::toResponse).toList();
    }

    private VendorResponse status(UUID id, VendorStatus status, String action, String actor) {
        Vendor vendor = findVendor(id);
        vendor.setStatus(status);
        vendor.setUpdatedBy(actor);
        audit(action, id, actor, status == VendorStatus.BLACKLISTED ? AuditSeverity.HIGH : AuditSeverity.MEDIUM);
        return mapper.toResponse(vendor);
    }

    private Vendor findVendor(UUID id) { return vendorRepository.findById(id).orElseThrow(() -> new VendorNotFoundException("Vendor not found")); }
    private LibraryBranch resolveBranch(UUID id) { return id == null ? null : branchRepository.findById(id).orElseThrow(() -> new VendorNotFoundException("Branch not found")); }
    private VendorCategory resolveCategory(UUID id) { return id == null ? null : categoryRepository.findById(id).orElseThrow(() -> new VendorNotFoundException("Vendor category not found")); }

    private VendorContract toContract(Vendor vendor, VendorContractRequest request) {
        return VendorContract.builder().vendor(vendor).contractNumber(request.contractNumber()).startDate(request.startDate())
                .endDate(request.endDate()).renewalDate(request.renewalDate()).contractValue(request.contractValue())
                .currency(request.currency()).status(request.status() == null ? ContractStatus.PENDING : request.status())
                .remarks(request.remarks()).build();
    }

    private String uniqueCode() {
        String code;
        do { code = VendorCodeGenerator.code(); } while (vendorRepository.existsByVendorCodeIgnoreCase(code));
        return code;
    }

    private String blankToNull(String value) { return value == null || value.isBlank() ? null : value.trim(); }

    private void audit(String action, UUID vendorId, String actor, AuditSeverity severity) {
        eventPublisher.publishEvent(AuditEvent.builder().eventType(AuditEventType.SYSTEM_EVENT).action(action)
                .moduleName("VENDOR").entityName("Vendor").entityId(vendorId == null ? null : vendorId.toString())
                .username(actor).severity(severity).remarks("Vendor management event").build());
    }
}
