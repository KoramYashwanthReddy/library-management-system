package com.yashwanth.librarymanagement.modules.inventoryaudit.entity;

import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@Entity
@Table(name = "library_inventory_locations",
        uniqueConstraints = @UniqueConstraint(name = "uk_inventory_locations_barcode", columnNames = "barcode"),
        indexes = {
                @Index(name = "idx_inventory_locations_branch", columnList = "branch_id"),
                @Index(name = "idx_inventory_locations_rack_shelf", columnList = "rack,shelf,section")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class InventoryLocation {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_id", nullable = false)
    private LibraryBranch branch;

    @Column(length = 120)
    private String building;

    @Column(length = 80)
    private String floor;

    @Column(length = 80)
    private String room;

    @Column(length = 80)
    private String rack;

    @Column(length = 80)
    private String shelf;

    @Column(length = 80)
    private String section;

    @Column(length = 120)
    private String barcode;

    @Column(length = 1_000)
    private String description;

    public String displayName() {
        return String.join("/", nullToBlank(building), nullToBlank(floor), nullToBlank(room), nullToBlank(rack),
                nullToBlank(shelf), nullToBlank(section)).replaceAll("/+", "/").replaceAll("^/|/$", "");
    }

    private String nullToBlank(String value) {
        return value == null ? "" : value;
    }

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
    }
}
