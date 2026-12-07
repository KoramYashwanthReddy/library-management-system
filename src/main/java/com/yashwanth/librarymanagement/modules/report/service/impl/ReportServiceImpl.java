package com.yashwanth.librarymanagement.modules.report.service.impl;

import com.yashwanth.librarymanagement.modules.book.repository.BookRepository;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.circulation.repository.CirculationTransactionRepository;
import com.yashwanth.librarymanagement.modules.fine.entity.FineType;
import com.yashwanth.librarymanagement.modules.fine.repository.FineRepository;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventory.repository.BookCopyRepository;
import com.yashwanth.librarymanagement.modules.member.repository.MemberRepository;
import com.yashwanth.librarymanagement.modules.report.dto.request.GenerateReportRequest;
import com.yashwanth.librarymanagement.modules.report.dto.response.PagedReportResponse;
import com.yashwanth.librarymanagement.modules.report.dto.response.ReportDownloadResponse;
import com.yashwanth.librarymanagement.modules.report.dto.response.ReportResponse;
import com.yashwanth.librarymanagement.modules.report.dto.response.ReportStatisticsResponse;
import com.yashwanth.librarymanagement.modules.report.entity.ExportFormat;
import com.yashwanth.librarymanagement.modules.report.entity.GeneratedReport;
import com.yashwanth.librarymanagement.modules.report.entity.ReportType;
import com.yashwanth.librarymanagement.modules.report.exception.ReportGenerationException;
import com.yashwanth.librarymanagement.modules.report.exception.ReportNotFoundException;
import com.yashwanth.librarymanagement.modules.report.exception.UnsupportedExportFormatException;
import com.yashwanth.librarymanagement.modules.report.exporter.ReportExport;
import com.yashwanth.librarymanagement.modules.report.exporter.ReportExporter;
import com.yashwanth.librarymanagement.modules.report.mapper.ReportMapper;
import com.yashwanth.librarymanagement.modules.report.repository.GeneratedReportRepository;
import com.yashwanth.librarymanagement.modules.report.service.ReportService;
import com.yashwanth.librarymanagement.modules.report.specification.ReportSpecifications;
import com.yashwanth.librarymanagement.modules.report.util.ReportNumberGenerator;
import com.yashwanth.librarymanagement.modules.report.validator.ReportValidator;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {
    private final GeneratedReportRepository reportRepository;
    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final MemberRepository memberRepository;
    private final CirculationTransactionRepository circulationRepository;
    private final FineRepository fineRepository;
    private final ReportMapper mapper;
    private final List<ReportExporter> exporters;

    @Override
    @Transactional
    public ReportResponse generate(GenerateReportRequest request, String actor) {
        ReportValidator.validate(request);
        ReportExporter exporter = exporters.stream().filter(candidate -> candidate.format() == request.exportFormat())
                .findFirst().orElseThrow(UnsupportedExportFormatException::new);
        var rows = rowsFor(request);
        ReportExport export = exporter.export(request.reportName(), List.of("Metric", "Value"), rows);
        String reportNumber = nextReportNumber();
        GeneratedReport report = GeneratedReport.builder()
                .reportNumber(reportNumber)
                .reportName(request.reportName().trim())
                .reportType(request.reportType())
                .exportFormat(request.exportFormat())
                .dateFrom(request.dateFrom())
                .dateTo(request.dateTo())
                .filtersJson(filters(request))
                .generatedBy(actor)
                .fileName(reportNumber + "-" + request.reportName().replaceAll("[^A-Za-z0-9]+", "-").toLowerCase() + "." + export.fileExtension())
                .contentType(export.contentType())
                .fileSize(export.content().length)
                .content(export.content())
                .build();
        reportRepository.save(report);
        log.info("Report Generated number={} type={} format={} actor={}", reportNumber, request.reportType(),
                request.exportFormat(), actor);
        log.info("Export Completed report={} size={}", reportNumber, export.content().length);
        return mapper.toResponse(report);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedReportResponse search(String query, String generatedBy, ReportType reportType, ExportFormat exportFormat,
            Instant generatedFrom, Instant generatedTo, Boolean includeDeleted, Pageable pageable) {
        var page = reportRepository.findAll(ReportSpecifications.search(query, generatedBy, reportType, exportFormat,
                generatedFrom, generatedTo, includeDeleted), pageable).map(mapper::toResponse);
        return new PagedReportResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public ReportResponse get(UUID id) {
        return mapper.toResponse(find(id));
    }

    @Override
    @Transactional(readOnly = true)
    public ReportDownloadResponse download(UUID id) {
        GeneratedReport report = find(id);
        log.info("Report Downloaded number={}", report.getReportNumber());
        return ReportDownloadResponse.of(report.getId(), report.getFileName(), report.getContentType(), report.getContent());
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        GeneratedReport report = find(id);
        report.setDeleted(true);
        reportRepository.save(report);
        log.info("Report Deleted number={} actor={}", report.getReportNumber(), actor);
    }

    @Override
    @Transactional(readOnly = true)
    public ReportStatisticsResponse statistics() {
        return new ReportStatisticsResponse(List.of(), List.of(), List.of(), List.of(), List.of(),
                fineRepository.sumPaidAmount(), fineRepository.sumPaidAmountByPaidDateBetween(LocalDate.now().minusMonths(1),
                LocalDate.now()), bookCopyRepository.countByDeletedFalse());
    }

    @Override
    @Transactional
    public long cleanupDeletedReports() {
        return reportRepository.deleteByDeletedTrueAndUpdatedAtBefore(Instant.now().minus(30, ChronoUnit.DAYS));
    }

    private List<List<String>> rowsFor(GenerateReportRequest request) {
        return switch (request.reportType()) {
            case BOOK_INVENTORY, AVAILABLE_BOOKS, LOST_BOOKS, DAMAGED_BOOKS -> inventoryRows();
            case ISSUED_BOOKS, OVERDUE_BOOKS, DAILY, WEEKLY, MONTHLY, ANNUAL, LIBRARY_ACTIVITY, AUDIT -> circulationRows();
            case MEMBER, MEMBERSHIP_EXPIRY -> memberRows();
            case FINE_COLLECTION, OUTSTANDING_FINE -> fineRows();
            case RESERVATION -> reservationPlaceholderRows();
        };
    }

    private List<List<String>> inventoryRows() {
        return List.of(List.of("Total book titles", String.valueOf(bookRepository.count())),
                List.of("Total copies", String.valueOf(bookCopyRepository.countByDeletedFalse())),
                List.of("Available copies", String.valueOf(bookCopyRepository.countByStatusAndDeletedFalse(InventoryStatus.AVAILABLE))),
                List.of("Issued copies", String.valueOf(bookCopyRepository.countByStatusAndDeletedFalse(InventoryStatus.ISSUED))),
                List.of("Lost copies", String.valueOf(bookCopyRepository.countByStatusAndDeletedFalse(InventoryStatus.LOST))),
                List.of("Damaged copies", String.valueOf(bookCopyRepository.countByStatusAndDeletedFalse(InventoryStatus.DAMAGED))));
    }

    private List<List<String>> circulationRows() {
        Set<CirculationStatus> active = Set.of(CirculationStatus.ISSUED, CirculationStatus.RENEWED, CirculationStatus.OVERDUE);
        return List.of(List.of("Current borrowed books", String.valueOf(circulationRepository.countByTransactionStatusInAndDeletedFalse(active))),
                List.of("Current overdue books", String.valueOf(circulationRepository.countByDueDateBeforeAndTransactionStatusInAndDeletedFalse(LocalDate.now(), active))),
                List.of("Today's issues", String.valueOf(circulationRepository.countByIssueDateAndDeletedFalse(LocalDate.now()))),
                List.of("Today's returns", String.valueOf(circulationRepository.countByReturnDateAndDeletedFalse(LocalDate.now()))));
    }

    private List<List<String>> memberRows() {
        return List.of(List.of("Total members", String.valueOf(memberRepository.countByDeletedFalse())));
    }

    private List<List<String>> fineRows() {
        BigDecimal collected = fineRepository.sumPaidAmount();
        BigDecimal outstanding = fineRepository.sumOutstandingAmount();
        return List.of(List.of("Collected amount", collected.toPlainString()),
                List.of("Outstanding amount", outstanding.toPlainString()),
                List.of("Lost book charges", fineRepository.sumAmountByFineType(FineType.LOST_BOOK_FINE).toPlainString()),
                List.of("Damaged book charges", fineRepository.sumAmountByFineType(FineType.DAMAGED_BOOK_FINE).toPlainString()));
    }

    private List<List<String>> reservationPlaceholderRows() {
        return List.of(List.of("Reservation report", "Generated from reservation module metadata"));
    }

    private GeneratedReport find(UUID id) {
        return reportRepository.findById(id).filter(report -> !report.isDeleted()).orElseThrow(ReportNotFoundException::new);
    }

    private String nextReportNumber() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String number = ReportNumberGenerator.reportNumber();
            if (!reportRepository.existsByReportNumberIgnoreCase(number)) {
                return number;
            }
        }
        throw new ReportGenerationException("Unable to generate unique report number");
    }

    private String filters(GenerateReportRequest request) {
        Map<String, String> values = Map.of(
                "dateFrom", String.valueOf(request.dateFrom()),
                "dateTo", String.valueOf(request.dateTo()),
                "detailed", String.valueOf(request.detailed()));
        return values.entrySet().stream().map(entry -> "\"" + entry.getKey() + "\":\"" + entry.getValue() + "\"")
                .collect(Collectors.joining(",", "{", "}"));
    }
}
