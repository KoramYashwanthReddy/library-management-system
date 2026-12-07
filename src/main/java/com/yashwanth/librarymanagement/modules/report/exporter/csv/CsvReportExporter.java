package com.yashwanth.librarymanagement.modules.report.exporter.csv;

import com.yashwanth.librarymanagement.modules.report.entity.ExportFormat;
import com.yashwanth.librarymanagement.modules.report.exporter.ReportExport;
import com.yashwanth.librarymanagement.modules.report.exporter.ReportExporter;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class CsvReportExporter implements ReportExporter {
    @Override
    public ExportFormat format() {
        return ExportFormat.CSV;
    }

    @Override
    public ReportExport export(String title, List<String> headers, List<List<String>> rows) {
        StringBuilder builder = new StringBuilder();
        builder.append(String.join(",", headers.stream().map(this::escape).toList())).append(System.lineSeparator());
        rows.forEach(row -> builder.append(String.join(",", row.stream().map(this::escape).toList())).append(System.lineSeparator()));
        return new ReportExport("csv", "text/csv", builder.toString().getBytes(StandardCharsets.UTF_8));
    }

    private String escape(String value) {
        String safe = value == null ? "" : value;
        return "\"" + safe.replace("\"", "\"\"") + "\"";
    }
}
