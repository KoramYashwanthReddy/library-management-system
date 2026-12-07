package com.yashwanth.librarymanagement.modules.inventoryaudit.repository;

import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryLocation;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryLocationRepository extends JpaRepository<InventoryLocation, UUID> {
    Optional<InventoryLocation> findByBarcodeIgnoreCase(String barcode);
    boolean existsByBarcodeIgnoreCase(String barcode);
}
