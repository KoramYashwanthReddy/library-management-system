package com.yashwanth.librarymanagement.modules.branch.util;

public final class BranchCodeNormalizer {
    private BranchCodeNormalizer() {}

    public static String normalize(String code) {
        return code == null ? null : code.trim().toUpperCase().replaceAll("[^A-Z0-9_-]", "-");
    }
}
