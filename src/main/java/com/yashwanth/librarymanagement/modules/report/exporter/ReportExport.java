package com.yashwanth.librarymanagement.modules.report.exporter;

public record ReportExport(String fileExtension, String contentType, byte[] content) {}
