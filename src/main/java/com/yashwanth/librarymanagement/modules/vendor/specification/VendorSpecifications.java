package com.yashwanth.librarymanagement.modules.vendor.specification;

import com.yashwanth.librarymanagement.modules.vendor.entity.Vendor;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorStatus;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorType;
import java.math.BigDecimal;
import java.util.UUID;
import org.springframework.data.jpa.domain.Specification;

public final class VendorSpecifications {
    private VendorSpecifications() {}

    public static Specification<Vendor> search(String query, VendorStatus status, VendorType vendorType,
            Boolean preferredVendor, UUID branchId, UUID categoryId, String country, String city, BigDecimal minRating) {
        return (root, cq, cb) -> {
            var predicate = cb.conjunction();
            if (query != null && !query.isBlank()) {
                String like = "%" + query.toLowerCase() + "%";
                predicate = cb.and(predicate, cb.or(
                        cb.like(cb.lower(root.get("vendorName")), like),
                        cb.like(cb.lower(root.get("vendorCode")), like),
                        cb.like(cb.lower(root.get("email")), like),
                        cb.like(cb.lower(root.get("gstNumber")), like),
                        cb.like(cb.lower(root.get("panNumber")), like),
                        cb.like(cb.lower(root.get("phone")), like)));
            }
            if (status != null) predicate = cb.and(predicate, cb.equal(root.get("status"), status));
            if (vendorType != null) predicate = cb.and(predicate, cb.equal(root.get("vendorType"), vendorType));
            if (preferredVendor != null) predicate = cb.and(predicate, cb.equal(root.get("preferredVendor"), preferredVendor));
            if (branchId != null) predicate = cb.and(predicate, cb.equal(root.get("branch").get("id"), branchId));
            if (categoryId != null) predicate = cb.and(predicate, cb.equal(root.get("category").get("id"), categoryId));
            if (minRating != null) predicate = cb.and(predicate, cb.greaterThanOrEqualTo(root.get("rating"), minRating));
            if ((country != null && !country.isBlank()) || (city != null && !city.isBlank())) {
                var address = root.join("addresses");
                if (country != null && !country.isBlank()) predicate = cb.and(predicate, cb.equal(cb.lower(address.get("country")), country.toLowerCase()));
                if (city != null && !city.isBlank()) predicate = cb.and(predicate, cb.equal(cb.lower(address.get("city")), city.toLowerCase()));
                cq.distinct(true);
            }
            return predicate;
        };
    }
}
