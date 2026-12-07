package com.yashwanth.librarymanagement.modules.branch.validator;

import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import com.yashwanth.librarymanagement.modules.branch.exception.InvalidBranchOperationException;
import java.time.ZoneId;
import org.springframework.stereotype.Component;

@Component
public class LibraryBranchValidator {
    public void validateTimezone(String timezone) {
        try {
            ZoneId.of(timezone);
        } catch (RuntimeException ex) {
            throw new InvalidBranchOperationException("Invalid branch timezone: " + timezone);
        }
    }

    public void validateParent(LibraryBranch branch, LibraryBranch parent) {
        if (parent == null) {
            return;
        }
        if (branch != null && branch.getId().equals(parent.getId())) {
            throw new InvalidBranchOperationException("Branch cannot be its own parent");
        }
        LibraryBranch cursor = parent.getParentBranch();
        while (cursor != null) {
            if (branch != null && branch.getId().equals(cursor.getId())) {
                throw new InvalidBranchOperationException("Branch hierarchy cannot contain cycles");
            }
            cursor = cursor.getParentBranch();
        }
    }
}
