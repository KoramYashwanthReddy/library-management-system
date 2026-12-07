package com.yashwanth.librarymanagement.modules.report.exporter.excel;

import com.yashwanth.librarymanagement.modules.report.entity.ExportFormat;
import com.yashwanth.librarymanagement.modules.report.exporter.ReportExport;
import com.yashwanth.librarymanagement.modules.report.exporter.ReportExporter;
import com.yashwanth.librarymanagement.modules.report.exporter.csv.CsvReportExporter;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class ExcelReportExporter implements ReportExporter {
    private final CsvReportExporter delegate = new CsvReportExporter();

    @Override
    public ExportFormat format() {
        return ExportFormat.EXCEL;
    }

    @Override
    public ReportExport export(String title, List<String> headers, List<List<String>> rows) {
        ReportExport csv = delegate.export(title, headers, rows);
        return new ReportExport("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", csv.content());
    }
}
