package com.yashwanth.librarymanagement.modules.procurement.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import jakarta.annotation.PostConstruct;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/procurement")
public class ProcurementPortalController {

    private static final String PROCUREMENT_ROLES =
            "hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','PROCUREMENT_MANAGER')";
    private static final DateTimeFormatter DISPLAY_TIME = DateTimeFormatter.ofPattern("dd MMM yyyy hh:mm a", Locale.ENGLISH);

    private final ResponseBuilder responseBuilder;
    private final Map<String, Map<String, Object>> contracts = new ConcurrentHashMap<>();
    private final Map<String, Map<String, Object>> budgets = new ConcurrentHashMap<>();
    private final Map<String, Map<String, Object>> reports = new ConcurrentHashMap<>();
    private final Map<String, Map<String, Object>> notifications = new ConcurrentHashMap<>();
    private final AtomicInteger contractSeq = new AtomicInteger(37);
    private final AtomicInteger budgetSeq = new AtomicInteger(8);
    private final AtomicInteger reportSeq = new AtomicInteger(49);
    private final AtomicInteger notificationSeq = new AtomicInteger(13);

    @PostConstruct
    void seed() {
        if (!contracts.isEmpty()) {
            return;
        }
        addContract("ctr-36", "CTR-2025-0036", "E-Resources Annual License", "Access to e-books and databases",
                "Scientific Publishers", "33AABCP1122G1Z8", "Collections", "Digital Resources", "2025-04-01",
                "2026-03-31", 2400000, "ACTIVE", "2026-01-15", false);
        addContract("ctr-35", "CTR-2025-0035", "Library Management System", "Software license and support",
                "LearnTech Solutions", "07AAKCL1234F2Z1", "IT Services", "Software", "2025-03-15",
                "2026-03-14", 1850000, "ACTIVE", "2026-01-01", true);
        addContract("ctr-34", "CTR-2025-0034", "Journals Subscription 2025", "Print and online journal access",
                "Global Books & More", "06AACCG9876D1Z3", "Collections", "Periodicals", "2025-01-01",
                "2025-12-31", 1250000, "ACTIVE", "2025-11-15", false);
        addContract("ctr-33", "CTR-2025-0033", "Barcode Scanners Maintenance", "Annual maintenance contract",
                "Book Supply India Pvt. Ltd.", "29AABCB1234C1Z5", "Library Services", "Hardware", "2025-02-10",
                "2026-02-09", 450000, "ACTIVE", "2025-12-10", true);
        addContract("ctr-32", "CTR-2025-0032", "Furniture Supply Agreement", "Library furniture and fittings",
                "Star Library Supplies", "27AAXCS4455H1Z2", "Administration", "Supplies", "2025-01-05",
                "2026-01-04", 985000, "ACTIVE", "2025-11-20", true);
        addContract("ctr-21", "CTR-2025-0021", "Digital Repository Hosting", "Cloud hosting and support",
                "E-Digital Resources", "29AABCE7788I1Z7", "IT Services", "Digital Resources", "2024-06-01",
                "2025-05-31", 375000, "EXPIRED", "", false);
        addContract("ctr-18", "CTR-2024-0018", "Printer AMC Contract", "Multi-function printer maintenance",
                "Newage Reading World", "09AAFCN2233J1Z6", "Administration", "Maintenance", "2024-04-01",
                "2025-03-31", 230890, "EXPIRED", "", false);

        addBudget("bud-7", "BUD-2025-0007", "Library Collections Budget", "Books, journals & e-resources",
                "Collections", "Books & E-Resources", 2025, 8000000, 6250000, 4820000, 740000);
        addBudget("bud-6", "BUD-2025-0006", "IT & Digital Resources Budget", "Hardware, software & digital tools",
                "IT Services", "IT & Software", 2025, 4000000, 2800000, 1975000, 520000);
        addBudget("bud-5", "BUD-2025-0005", "Infrastructure & Equipment", "Furniture, fixtures & equipment",
                "Administration", "Infrastructure", 2025, 3500000, 2450000, 1760000, 360000);
        addBudget("bud-4", "BUD-2025-0004", "Maintenance & Operations", "Maintenance & operational expenses",
                "Administration", "Maintenance", 2025, 2000000, 1200000, 780000, 260000);
        addBudget("bud-3", "BUD-2025-0003", "Research & Development", "Research support & publications",
                "Research", "Research Support", 2025, 1500000, 900000, 540000, 180000);
        addBudget("bud-2", "BUD-2025-0002", "Training & Capacity Building", "Staff training & development",
                "HR", "Training", 2025, 1000000, 660000, 325000, 115000);
        addBudget("bud-1", "BUD-2025-0001", "Contingency Budget", "Unforeseen & emergency expenses",
                "Administration", "Contingency", 2025, 5000000, 3600000, 3075000, 410000);

        addReport("rep-1", "Purchase Order Summary", "Summary of all purchase orders", "Procurement",
                "Overview of POs by status, vendor, and amount", "Koram Yashwanth Reddy",
                "2025-05-22T10:30:00", "Weekly", "PDF, Excel", "SCHEDULED", "Procurement", 32);
        addReport("rep-2", "Monthly Spend Analysis", "Monthly spending trend analysis", "Financial",
                "Analysis of spending by department and category", "Koram Yashwanth Reddy",
                "2025-05-20T09:15:00", "Monthly", "PDF, Excel", "SCHEDULED", "Administration", 28);
        addReport("rep-3", "Vendor Performance Report", "Vendor performance metrics", "Vendor",
                "Performance evaluation of vendors", "System", "2025-05-19T16:45:00", "Monthly",
                "PDF", "SCHEDULED", "Procurement", 24);
        addReport("rep-4", "Budget vs Actual Report", "Budget utilization report", "Financial",
                "Comparison of budget vs actual spending", "Koram Yashwanth Reddy", "2025-05-18T11:20:00",
                "Monthly", "Excel", "ON_DEMAND", "Administration", 22);
        addReport("rep-5", "Inventory Valuation Report", "Inventory valuation summary", "Inventory",
                "Current inventory valuation report", "System", "2025-05-17T14:30:00", "Weekly",
                "PDF, Excel", "SCHEDULED", "Collections", 20);
        addReport("rep-6", "Compliance Summary", "Compliance and audit summary", "Compliance",
                "Compliance status and audit findings", "Koram Yashwanth Reddy", "2025-05-15T15:10:00",
                "Quarterly", "PDF", "SCHEDULED", "Procurement", 18);

        addNotification("ntf-1", "Purchase Order Requires Approval",
                "PO# PO-2025-0072 from Book Supply India Pvt. Ltd. requires your approval.",
                "Purchase Orders", "IMPORTANT", "10:30 AM", true, false, "View PO", "file", "red");
        addNotification("ntf-2", "Goods Receipt Pending",
                "GRN# GRN-2025-0068 has been created and is pending verification.",
                "Goods Receiving", "HIGH", "09:15 AM", true, false, "View GRN", "truck", "blue");
        addNotification("ntf-3", "Invoice Overdue",
                "Invoice INV-2025-0045 from Global Books & More is overdue by 7 days.",
                "Invoices", "IMPORTANT", "Yesterday, 04:45 PM", true, false, "View Invoice", "file", "green");
        addNotification("ntf-4", "Budget Threshold Alert",
                "IT & Digital Resources budget utilization has reached 90% of allocated amount.",
                "Budget", "WARNING", "Yesterday, 02:20 PM", true, false, "View Budget", "calendar", "orange");
    }

    @GetMapping("/contracts")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> contracts(@RequestParam(required = false) String query,
            @RequestParam(required = false) String status, @RequestParam(required = false) String vendor,
            @RequestParam(required = false) String department, @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size,
            HttpServletRequest request) {
        List<Map<String, Object>> rows = filter(contracts, query, status, vendor, department, category);
        rows.sort(Comparator.comparing(item -> text(item, "endDate")));
        return responseBuilder.success(page(rows, page, size), request.getRequestURI());
    }

    @PostMapping("/contracts")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> createContract(@RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Map<String, Object> item = new LinkedHashMap<>(safe(body));
        int seq = contractSeq.getAndIncrement();
        item.put("id", UUID.randomUUID().toString());
        item.put("contractNumber", "CTR-2025-" + String.format("%04d", seq));
        item.put("title", firstText(item, "contractTitle", "title", "Vendor Contract"));
        item.put("subtitle", firstText(item, "description", "terms", "Contract terms and compliance"));
        item.put("vendorName", firstText(item, "vendorName", "vendor", "Vendor"));
        item.putIfAbsent("status", "ACTIVE");
        item.putIfAbsent("createdAt", LocalDateTime.now().toString());
        contracts.put(text(item, "id"), item);
        return responseBuilder.success(item, "Contract saved", request.getRequestURI());
    }

    @GetMapping("/contracts/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> contract(@PathVariable String id, HttpServletRequest request) {
        return responseBuilder.success(item(contracts, id), request.getRequestURI());
    }

    @PutMapping("/contracts/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> updateContract(@PathVariable String id, @RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Map<String, Object> item = item(contracts, id);
        item.putAll(safe(body));
        item.put("id", id);
        item.put("title", firstText(item, "contractTitle", "title", "Vendor Contract"));
        item.put("subtitle", firstText(item, "description", "terms", "Contract terms and compliance"));
        contracts.put(id, item);
        return responseBuilder.success(item, "Contract updated", request.getRequestURI());
    }

    @PostMapping("/contracts/{id}/renew")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> renewContract(@PathVariable String id, HttpServletRequest request) {
        Map<String, Object> item = item(contracts, id);
        item.put("status", "ACTIVE");
        item.put("renewalDate", LocalDate.now().plusDays(90).toString());
        contracts.put(id, item);
        return responseBuilder.success(item, "Contract renewal prepared", request.getRequestURI());
    }

    @GetMapping("/budgets")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> budgets(@RequestParam(required = false) String query,
            @RequestParam(required = false) String department, @RequestParam(required = false) String category,
            @RequestParam(required = false) String status, @RequestParam(required = false) String year,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size,
            HttpServletRequest request) {
        List<Map<String, Object>> rows = filter(budgets, query, status, null, department, category).stream()
                .filter(item -> blank(year) || year.equals(text(item, "year")))
                .toList();
        return responseBuilder.success(page(rows, page, size), request.getRequestURI());
    }

    @PostMapping("/budgets")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> createBudget(@RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Map<String, Object> item = new LinkedHashMap<>(safe(body));
        int seq = budgetSeq.getAndIncrement();
        item.put("id", UUID.randomUUID().toString());
        item.put("budgetNumber", "BUD-2025-" + String.format("%04d", seq));
        item.put("name", firstText(item, "budgetName", "name", "Procurement Budget"));
        item.put("subtitle", firstText(item, "description", "subtitle", "Budget allocation"));
        item.putIfAbsent("status", "ACTIVE");
        item.putIfAbsent("available", number(item, "allocated") - number(item, "spent"));
        budgets.put(text(item, "id"), item);
        return responseBuilder.success(item, "Budget saved", request.getRequestURI());
    }

    @GetMapping("/budgets/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> budget(@PathVariable String id, HttpServletRequest request) {
        return responseBuilder.success(item(budgets, id), request.getRequestURI());
    }

    @PutMapping("/budgets/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> updateBudget(@PathVariable String id, @RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Map<String, Object> item = item(budgets, id);
        item.putAll(safe(body));
        item.put("id", id);
        item.put("name", firstText(item, "budgetName", "name", "Procurement Budget"));
        item.put("subtitle", firstText(item, "description", "subtitle", "Budget allocation"));
        item.put("available", number(item, "allocated") - number(item, "spent"));
        budgets.put(id, item);
        return responseBuilder.success(item, "Budget updated", request.getRequestURI());
    }

    @GetMapping("/reports")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> reports(@RequestParam(required = false) String category,
            @RequestParam(required = false) String department, @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size,
            HttpServletRequest request) {
        List<Map<String, Object>> rows = filter(reports, null, status, null, department, category);
        rows.sort(Comparator.comparing((Map<String, Object> item) -> text(item, "lastGenerated")).reversed());
        return responseBuilder.success(page(rows, page, size), request.getRequestURI());
    }

    @PostMapping("/reports")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> createReport(@RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Map<String, Object> item = new LinkedHashMap<>(safe(body));
        item.put("id", UUID.randomUUID().toString());
        item.put("reportId", "REP-2025-" + String.format("%04d", reportSeq.getAndIncrement()));
        item.put("name", firstText(item, "reportName", "name", "Procurement Report"));
        item.put("lastGenerated", LocalDateTime.now().toString());
        item.putIfAbsent("generatedBy", "Koram Yashwanth Reddy");
        item.putIfAbsent("downloads", 0);
        reports.put(text(item, "id"), item);
        return responseBuilder.success(item, "Report saved", request.getRequestURI());
    }

    @GetMapping("/reports/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> report(@PathVariable String id, HttpServletRequest request) {
        return responseBuilder.success(item(reports, id), request.getRequestURI());
    }

    @PutMapping("/reports/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> updateReport(@PathVariable String id, @RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Map<String, Object> item = item(reports, id);
        item.putAll(safe(body));
        item.put("id", id);
        item.put("name", firstText(item, "reportName", "name", "Procurement Report"));
        reports.put(id, item);
        return responseBuilder.success(item, "Report updated", request.getRequestURI());
    }

    @GetMapping("/notifications")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> notifications(@RequestParam(required = false) String filter,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size,
            HttpServletRequest request) {
        List<Map<String, Object>> rows = new ArrayList<>(notifications.values()).stream()
                .filter(item -> matchesNotificationFilter(item, filter))
                .toList();
        return responseBuilder.success(page(rows, page, size), request.getRequestURI());
    }

    @PostMapping("/notifications")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> createNotification(@RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        Map<String, Object> item = new LinkedHashMap<>(safe(body));
        item.put("id", UUID.randomUUID().toString());
        item.put("notificationNumber", "NTF-2025-" + String.format("%04d", notificationSeq.getAndIncrement()));
        item.putIfAbsent("time", LocalDateTime.now().format(DISPLAY_TIME));
        item.putIfAbsent("unread", true);
        item.putIfAbsent("archived", false);
        item.putIfAbsent("icon", "bell");
        item.putIfAbsent("tone", notificationTone(text(item, "priority")));
        notifications.put(text(item, "id"), item);
        return responseBuilder.success(item, "Notification created", request.getRequestURI());
    }

    @GetMapping("/notifications/{id}")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> notification(@PathVariable String id, HttpServletRequest request) {
        return responseBuilder.success(item(notifications, id), request.getRequestURI());
    }

    @PatchMapping("/notifications/{id}/read")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> readNotification(@PathVariable String id, HttpServletRequest request) {
        Map<String, Object> item = item(notifications, id);
        item.put("unread", false);
        item.put("read", true);
        notifications.put(id, item);
        return responseBuilder.success(item, "Notification read", request.getRequestURI());
    }

    @PostMapping("/notifications/read-all")
    @PreAuthorize(PROCUREMENT_ROLES)
    public ApiResponse<Map<String, Object>> readAllNotifications(HttpServletRequest request) {
        notifications.values().forEach(item -> {
            item.put("unread", false);
            item.put("read", true);
        });
        return responseBuilder.success(Map.of("updated", notifications.size()), "Notifications read",
                request.getRequestURI());
    }

    private void addContract(String id, String number, String title, String subtitle, String vendorName, String gstin,
            String department, String category, String startDate, String endDate, double value, String status,
            String renewalDate, boolean autoRenewal) {
        contracts.put(id, record("id", id, "contractNumber", number, "title", title, "contractTitle", title,
                "subtitle", subtitle, "vendorName", vendorName, "gstin", gstin, "department", department,
                "category", category, "startDate", startDate, "endDate", endDate, "contractValue", value,
                "status", status, "renewalDate", renewalDate, "autoRenewal", autoRenewal));
    }

    private void addBudget(String id, String number, String name, String subtitle, String department, String category,
            int year, double totalBudget, double allocated, double spent, double committed) {
        budgets.put(id, record("id", id, "budgetNumber", number, "name", name, "budgetName", name,
                "subtitle", subtitle, "department", department, "category", category, "year", year,
                "totalBudget", totalBudget, "allocated", allocated, "spent", spent, "committed", committed,
                "available", allocated - spent, "status", "ACTIVE"));
    }

    private void addReport(String id, String name, String subtitle, String category, String description,
            String generatedBy, String lastGenerated, String frequency, String formats, String status,
            String department, int downloads) {
        reports.put(id, record("id", id, "name", name, "reportName", name, "subtitle", subtitle,
                "category", category, "description", description, "generatedBy", generatedBy,
                "lastGenerated", lastGenerated, "frequency", frequency, "formats", formats, "status", status,
                "department", department, "downloads", downloads));
    }

    private void addNotification(String id, String title, String message, String category, String priority, String time,
            boolean unread, boolean archived, String action, String icon, String tone) {
        notifications.put(id, record("id", id, "title", title, "message", message, "category", category,
                "priority", priority, "time", time, "unread", unread, "archived", archived, "action", action,
                "icon", icon, "tone", tone));
    }

    private Map<String, Object> page(List<Map<String, Object>> rows, int page, int size) {
        int safeSize = Math.max(1, Math.min(size, ApiConstants.MAX_PAGE_SIZE));
        int safePage = Math.max(0, page);
        int total = rows.size();
        int from = Math.min(safePage * safeSize, total);
        int to = Math.min(from + safeSize, total);
        int totalPages = Math.max(1, (int) Math.ceil(total / (double) safeSize));
        return record("content", rows.subList(from, to), "page", safePage, "size", safeSize,
                "totalElements", total, "totalPages", totalPages, "last", safePage >= totalPages - 1);
    }

    private List<Map<String, Object>> filter(Map<String, Map<String, Object>> source, String query, String status,
            String vendor, String department, String category) {
        String q = lower(query);
        return source.values().stream()
                .filter(item -> blank(q) || item.values().stream().anyMatch(value -> lower(value).contains(q)))
                .filter(item -> blank(status) || text(item, "status").equalsIgnoreCase(status))
                .filter(item -> blank(vendor) || text(item, "vendorName").equalsIgnoreCase(vendor)
                        || text(item, "vendor").equalsIgnoreCase(vendor))
                .filter(item -> blank(department) || text(item, "department").equalsIgnoreCase(department))
                .filter(item -> blank(category) || text(item, "category").equalsIgnoreCase(category))
                .collect(Collectors.toCollection(ArrayList::new));
    }

    private boolean matchesNotificationFilter(Map<String, Object> item, String filter) {
        if (blank(filter)) {
            return !Boolean.TRUE.equals(item.get("archived"));
        }
        if ("UNREAD".equalsIgnoreCase(filter)) {
            return Boolean.TRUE.equals(item.get("unread"));
        }
        if ("IMPORTANT".equalsIgnoreCase(filter)) {
            return "IMPORTANT".equalsIgnoreCase(text(item, "priority")) || "HIGH".equalsIgnoreCase(text(item, "priority"));
        }
        if ("ARCHIVED".equalsIgnoreCase(filter)) {
            return Boolean.TRUE.equals(item.get("archived"));
        }
        return true;
    }

    private Map<String, Object> item(Map<String, Map<String, Object>> source, String id) {
        return new LinkedHashMap<>(source.getOrDefault(id, record("id", id, "status", "NOT_FOUND")));
    }

    private Map<String, Object> safe(Map<String, Object> body) {
        return body == null ? Map.of() : body;
    }

    private Map<String, Object> record(Object... values) {
        Map<String, Object> item = new LinkedHashMap<>();
        for (int index = 0; index < values.length - 1; index += 2) {
            item.put(String.valueOf(values[index]), values[index + 1]);
        }
        return item;
    }

    private String firstText(Map<String, Object> item, String first, String second, String fallback) {
        String value = text(item, first);
        if (!blank(value)) {
            return value;
        }
        value = text(item, second);
        return blank(value) ? fallback : value;
    }

    private double number(Map<String, Object> item, String key) {
        Object value = item.get(key);
        if (value instanceof Number number) {
            return number.doubleValue();
        }
        try {
            return Double.parseDouble(String.valueOf(value));
        } catch (RuntimeException ignored) {
            return 0;
        }
    }

    private String text(Map<String, Object> item, String key) {
        Object value = item.get(key);
        return value == null ? "" : String.valueOf(value);
    }

    private String lower(Object value) {
        return value == null ? "" : String.valueOf(value).toLowerCase(Locale.ENGLISH);
    }

    private boolean blank(String value) {
        return value == null || value.isBlank();
    }

    private String notificationTone(String priority) {
        if ("IMPORTANT".equalsIgnoreCase(priority)) {
            return "red";
        }
        if ("HIGH".equalsIgnoreCase(priority)) {
            return "orange";
        }
        if ("WARNING".equalsIgnoreCase(priority)) {
            return "gold";
        }
        return "blue";
    }
}
