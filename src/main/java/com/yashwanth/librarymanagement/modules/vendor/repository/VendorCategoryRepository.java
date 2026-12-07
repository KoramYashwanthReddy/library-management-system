package com.yashwanth.librarymanagement.modules.vendor.repository;

import com.yashwanth.librarymanagement.modules.vendor.entity.VendorCategory;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VendorCategoryRepository extends JpaRepository<VendorCategory, UUID> {}
