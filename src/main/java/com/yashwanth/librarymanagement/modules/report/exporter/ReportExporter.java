package com.yashwanth.librarymanagement.modules.report.exporter;

import com.yashwanth.librarymanagement.modules.report.entity.ExportFormat;
import java.util.List;

public interface ReportExporter {
    ExportFormat format();

    ReportExport export(String title, List<String> headers, List<List<String>> rows);
}
