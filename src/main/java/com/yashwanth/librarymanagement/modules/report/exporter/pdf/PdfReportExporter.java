package com.yashwanth.librarymanagement.modules.report.exporter.pdf;

import com.yashwanth.librarymanagement.modules.report.entity.ExportFormat;
import com.yashwanth.librarymanagement.modules.report.exporter.ReportExport;
import com.yashwanth.librarymanagement.modules.report.exporter.ReportExporter;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class PdfReportExporter implements ReportExporter {
    @Override
    public ExportFormat format() {
        return ExportFormat.PDF;
    }

    @Override
    public ReportExport export(String title, List<String> headers, List<List<String>> rows) {
        String text = title + "\\n" + String.join(" | ", headers) + "\\n"
                + rows.stream().map(row -> String.join(" | ", row)).reduce("", (left, right) -> left + "\\n" + right);
        String pdf = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n"
                + "2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n"
                + "3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n"
                + "4 0 obj<</Length " + (text.length() + 64) + ">>stream\nBT /F1 10 Tf 40 760 Td ("
                + sanitize(text) + ") Tj ET\nendstream endobj\n"
                + "5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF";
        return new ReportExport("pdf", "application/pdf", pdf.getBytes(StandardCharsets.UTF_8));
    }

    private String sanitize(String value) {
        return value.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)").replace("\n", "  ");
    }
}
