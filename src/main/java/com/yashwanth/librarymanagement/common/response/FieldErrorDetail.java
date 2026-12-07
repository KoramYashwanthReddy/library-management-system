package com.yashwanth.librarymanagement.common.response;

public record FieldErrorDetail(String field, String code, String message, Object rejectedValue) {}
