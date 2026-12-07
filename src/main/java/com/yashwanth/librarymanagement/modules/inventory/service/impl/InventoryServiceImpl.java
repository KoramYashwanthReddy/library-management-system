package com.yashwanth.librarymanagement.modules.inventory.service.impl;

import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.book.exception.BookNotFoundException;
import com.yashwanth.librarymanagement.modules.book.repository.BookRepository;
import com.yashwanth.librarymanagement.modules.inventory.dto.request.CreateBookCopyRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.request.UpdateBookCopyConditionRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.request.UpdateBookCopyRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.request.UpdateInventoryStatusRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.BookCopyResponse;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.InventoryStatisticsResponse;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.PagedInventoryResponse;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventory.exception.BookCopyNotFoundException;
import com.yashwanth.librarymanagement.modules.inventory.mapper.BookCopyMapper;
import com.yashwanth.librarymanagement.modules.inventory.repository.BookCopyRepository;
import com.yashwanth.librarymanagement.modules.inventory.service.InventoryService;
import com.yashwanth.librarymanagement.modules.inventory.specification.BookCopySpecifications;
import com.yashwanth.librarymanagement.modules.inventory.util.InventoryCodeGenerator;
import com.yashwanth.librarymanagement.modules.inventory.validator.BookCopyValidator;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class InventoryServiceImpl implements InventoryService {
    private final BookCopyRepository copyRepository;
    private final BookRepository bookRepository;
    private final BookCopyMapper mapper;
    private final BookCopyValidator validator;

    @Override
    @Transactional
    public BookCopyResponse register(CreateBookCopyRequest request, String actor) {
        validator.validateAuditDates(request.acquisitionDate(), request.lastInventoryAudit());
        validator.validateRfidTag(request.rfidTag());
        String inventoryNumber = nextUniqueInventoryNumber();
        String barcode = nextUniqueBarcode();
        BookCopy copy = BookCopy.builder()
                .inventoryNumber(inventoryNumber)
                .barcode(barcode)
                .qrCode(InventoryCodeGenerator.qrCode(barcode))
                .rfidTag(normalize(request.rfidTag()))
                .book(resolveBook(request.bookId()))
                .acquisitionDate(request.acquisitionDate())
                .purchasePrice(request.purchasePrice())
                .vendor(normalize(request.vendor()))
                .shelf(normalize(request.shelf()))
                .rack(normalize(request.rack()))
                .condition(request.condition() == null ? BookCondition.GOOD : request.condition())
                .status(request.status() == null ? InventoryStatus.AVAILABLE : request.status())
                .lastInventoryAudit(request.lastInventoryAudit())
                .remarks(normalize(request.remarks()))
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        copyRepository.save(copy);
        log.info("Book Copy Registered id={} inventoryNumber={} barcode={} actor={}", copy.getId(),
                copy.getInventoryNumber(), copy.getBarcode(), actor);
        return mapper.toResponse(copy);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedInventoryResponse search(String query, UUID bookId, String shelf, String rack, InventoryStatus status,
            BookCondition condition, Boolean available, Boolean includeDeleted, Pageable pageable) {
        var page = copyRepository.findAll(BookCopySpecifications.search(query, bookId, shelf, rack, status, condition,
                available, includeDeleted), pageable).map(mapper::toResponse);
        return new PagedInventoryResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public BookCopyResponse get(UUID id) {
        return mapper.toResponse(findActive(id));
    }

    @Override
    @Transactional
    public BookCopyResponse update(UUID id, UpdateBookCopyRequest request, String actor) {
        BookCopy copy = findActive(id);
        validator.validateAuditDates(request.acquisitionDate(), request.lastInventoryAudit());
        copy.setBook(resolveBook(request.bookId()));
        copy.setRfidTag(normalize(request.rfidTag()));
        copy.setAcquisitionDate(request.acquisitionDate());
        copy.setPurchasePrice(request.purchasePrice());
        copy.setVendor(normalize(request.vendor()));
        copy.setShelf(normalize(request.shelf()));
        copy.setRack(normalize(request.rack()));
        copy.setCondition(request.condition() == null ? copy.getCondition() : request.condition());
        copy.setStatus(request.status() == null ? copy.getStatus() : request.status());
        copy.setLastInventoryAudit(request.lastInventoryAudit());
        copy.setRemarks(normalize(request.remarks()));
        copy.setUpdatedBy(actor);
        copyRepository.save(copy);
        log.info("Book Copy Updated id={} actor={}", id, actor);
        return mapper.toResponse(copy);
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        BookCopy copy = findActive(id);
        validator.validateDeleteAllowed(copy);
        copy.setDeleted(true);
        copy.setStatus(InventoryStatus.DISCARDED);
        copy.setUpdatedBy(actor);
        copyRepository.save(copy);
        log.info("Inventory Deleted id={} actor={}", id, actor);
    }

    @Override
    @Transactional
    public BookCopyResponse restore(UUID id, String actor) {
        BookCopy copy = copyRepository.findById(id).orElseThrow(BookCopyNotFoundException::new);
        copy.setDeleted(false);
        copy.setStatus(InventoryStatus.AVAILABLE);
        copy.setUpdatedBy(actor);
        copyRepository.save(copy);
        log.info("Inventory Restored id={} actor={}", id, actor);
        return mapper.toResponse(copy);
    }

    @Override
    @Transactional
    public BookCopyResponse updateStatus(UUID id, UpdateInventoryStatusRequest request, String actor) {
        validator.validateStatusChange(request.status());
        BookCopy copy = findActive(id);
        copy.setStatus(request.status());
        copy.setRemarks(mergeRemarks(copy.getRemarks(), request.remarks()));
        copy.setUpdatedBy(actor);
        copyRepository.save(copy);
        log.info("Status Changed id={} status={} actor={}", id, request.status(), actor);
        return mapper.toResponse(copy);
    }

    @Override
    @Transactional
    public BookCopyResponse updateCondition(UUID id, UpdateBookCopyConditionRequest request, String actor) {
        BookCopy copy = findActive(id);
        copy.setCondition(request.condition());
        if (request.condition() == BookCondition.DAMAGED && copy.getStatus() == InventoryStatus.AVAILABLE) {
            copy.setStatus(InventoryStatus.DAMAGED);
        }
        copy.setRemarks(mergeRemarks(copy.getRemarks(), request.remarks()));
        copy.setUpdatedBy(actor);
        copyRepository.save(copy);
        log.info("Condition Changed id={} condition={} actor={}", id, request.condition(), actor);
        return mapper.toResponse(copy);
    }

    @Override
    @Transactional(readOnly = true)
    public BookCopyResponse getByBarcode(String barcode) {
        return copyRepository.findByBarcodeIgnoreCaseAndDeletedFalse(barcode).map(mapper::toResponse)
                .orElseThrow(BookCopyNotFoundException::new);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookCopyResponse> getByBook(UUID bookId) {
        return copyRepository.findByBookIdAndDeletedFalse(bookId).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public InventoryStatisticsResponse statistics() {
        return new InventoryStatisticsResponse(copyRepository.countByDeletedFalse(),
                copyRepository.countByStatusAndDeletedFalse(InventoryStatus.AVAILABLE),
                copyRepository.countByStatusAndDeletedFalse(InventoryStatus.ISSUED),
                copyRepository.countByStatusAndDeletedFalse(InventoryStatus.RESERVED),
                copyRepository.countByStatusAndDeletedFalse(InventoryStatus.LOST),
                copyRepository.countByStatusAndDeletedFalse(InventoryStatus.DAMAGED),
                copyRepository.countByStatusAndDeletedFalse(InventoryStatus.UNDER_REPAIR),
                copyRepository.countByStatusAndDeletedFalse(InventoryStatus.DISCARDED));
    }

    private BookCopy findActive(UUID id) {
        return copyRepository.findById(id).filter(copy -> !copy.isDeleted()).orElseThrow(BookCopyNotFoundException::new);
    }

    private Book resolveBook(UUID bookId) {
        return bookRepository.findById(bookId).filter(book -> !book.isDeleted()).orElseThrow(BookNotFoundException::new);
    }

    private String nextUniqueInventoryNumber() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String inventoryNumber = InventoryCodeGenerator.inventoryNumber();
            if (!copyRepository.existsByInventoryNumberIgnoreCase(inventoryNumber)) {
                return inventoryNumber;
            }
        }
        throw new com.yashwanth.librarymanagement.modules.inventory.exception.DuplicateInventoryNumberException();
    }

    private String nextUniqueBarcode() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String barcode = InventoryCodeGenerator.barcode();
            if (!copyRepository.existsByBarcodeIgnoreCase(barcode)) {
                return barcode;
            }
        }
        throw new com.yashwanth.librarymanagement.modules.inventory.exception.DuplicateBarcodeException();
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String mergeRemarks(String existing, String addition) {
        String normalized = normalize(addition);
        if (normalized == null) {
            return existing;
        }
        return existing == null || existing.isBlank() ? normalized : existing + System.lineSeparator() + normalized;
    }
}
