package com.yashwanth.librarymanagement.modules.branch.mapper;

import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.branch.dto.response.BranchResponse;
import com.yashwanth.librarymanagement.modules.branch.dto.response.BranchSummaryResponse;
import com.yashwanth.librarymanagement.modules.branch.dto.response.InventoryTransferResponse;
import com.yashwanth.librarymanagement.modules.branch.entity.InventoryTransfer;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import org.springframework.stereotype.Component;

@Component
public class LibraryBranchMapper {
    public BranchSummaryResponse toSummary(LibraryBranch branch) {
        return new BranchSummaryResponse(branch.getId(), branch.getBranchCode(), branch.getBranchName(), branch.getShortName(),
                branch.getBranchType(), branch.getStatus(), branch.getCity(), branch.getCountry(), managerName(branch.getManager()),
                branch.isDeleted());
    }

    public BranchResponse toResponse(LibraryBranch branch) {
        LibraryBranch parent = branch.getParentBranch();
        AuthUser manager = branch.getManager();
        return new BranchResponse(branch.getId(), branch.getBranchCode(), branch.getBranchName(), branch.getShortName(),
                branch.getBranchType(), parent == null ? null : parent.getId(), parent == null ? null : parent.getBranchName(),
                branch.getEmail(), branch.getPhone(), branch.getWebsite(), branch.getAddressLine1(), branch.getAddressLine2(),
                branch.getCity(), branch.getState(), branch.getCountry(), branch.getPostalCode(), branch.getLatitude(),
                branch.getLongitude(), branch.getTimezone(), branch.getWorkingHours(), branch.getStatus(),
                manager == null ? null : manager.getId(), managerName(manager), branch.getEstablishedDate(), branch.getLogoUrl(),
                branch.getRemarks(), branch.getCreatedAt(), branch.getUpdatedAt(), branch.getCreatedBy(), branch.getUpdatedBy(),
                branch.isDeleted());
    }

    public InventoryTransferResponse toTransferResponse(InventoryTransfer transfer) {
        return new InventoryTransferResponse(transfer.getId(), transfer.getTransferNumber(), transfer.getBookCopy().getId(),
                transfer.getBookCopy().getInventoryNumber(), transfer.getSourceBranch().getId(), transfer.getSourceBranch().getBranchName(),
                transfer.getDestinationBranch().getId(), transfer.getDestinationBranch().getBranchName(), transfer.getStatus(),
                transfer.getReason(), transfer.getRemarks(), transfer.getRequestedAt(), transfer.getApprovedAt(), transfer.getDispatchedAt(),
                transfer.getReceivedAt(), transfer.getRequestedBy(), transfer.getApprovedBy(), transfer.getReceivedBy());
    }

    private String managerName(AuthUser manager) {
        return manager == null ? null : manager.getFullName() == null || manager.getFullName().isBlank()
                ? manager.getUsername()
                : manager.getFullName();
    }
}
