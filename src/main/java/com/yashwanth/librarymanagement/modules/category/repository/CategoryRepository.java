package com.yashwanth.librarymanagement.modules.category.repository;

import com.yashwanth.librarymanagement.modules.category.entity.Category;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface CategoryRepository extends JpaRepository<Category, UUID>, JpaSpecificationExecutor<Category> {
    boolean existsByCodeIgnoreCaseAndDeletedFalse(String code);

    boolean existsByNameIgnoreCaseAndDeletedFalse(String name);

    Optional<Category> findByCodeIgnoreCaseAndDeletedFalse(String code);

    Optional<Category> findByNameIgnoreCaseAndDeletedFalse(String name);

    List<Category> findByParentIsNullAndDeletedFalseOrderByDisplayOrderAscNameAsc();

    List<Category> findByParentIdAndDeletedFalseOrderByDisplayOrderAscNameAsc(UUID parentId);

    boolean existsByParentIdAndDeletedFalse(UUID parentId);
}
