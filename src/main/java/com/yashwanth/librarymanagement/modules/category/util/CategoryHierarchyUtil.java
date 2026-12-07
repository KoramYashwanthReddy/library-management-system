package com.yashwanth.librarymanagement.modules.category.util;

import com.yashwanth.librarymanagement.modules.category.entity.Category;
import java.util.UUID;
import lombok.experimental.UtilityClass;

@UtilityClass
public class CategoryHierarchyUtil {
    public static int levelFor(Category parent) {
        return parent == null ? 0 : parent.getLevel() + 1;
    }

    public static boolean isDescendantOf(Category possibleDescendant, UUID ancestorId) {
        Category current = possibleDescendant;
        while (current != null) {
            if (current.getId() != null && current.getId().equals(ancestorId)) {
                return true;
            }
            current = current.getParent();
        }
        return false;
    }
}
