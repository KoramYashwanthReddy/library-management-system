package com.yashwanth.librarymanagement.modules.branch.service;

import com.yashwanth.librarymanagement.modules.branch.dto.request.CreateBranchRequest;
import com.yashwanth.librarymanagement.modules.branch.dto.request.TransferInventoryRequest;
import com.yashwanth.librarymanagement.modules.branch.dto.request.UpdateBranchRequest;
import com.yashwanth.librarymanagement.modules.branch.dto.response.BranchResponse;
import com.yashwanth.librarymanagement.modules.branch.dto.response.BranchStatisticsResponse;
import com.yashwanth.librarymanagement.modules.branch.dto.response.InventoryTransferResponse;
import com.yashwanth.librarymanagement.modules.branch.dto.response.PagedBranchResponse;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchStatus;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchType;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Pageable;

public interface LibraryBranchService {
    BranchResponse create(CreateBranchRequest request, String actor);

    PagedBranchResponse search(String query, BranchType branchType, BranchStatus status, String city, String country,
            UUID managerId, Boolean includeDeleted, Pageable pageable);

    BranchResponse get(UUID id);

    BranchResponse update(UUID id, UpdateBranchRequest request, String actor);

    void delete(UUID id, String actor);

    BranchResponse restore(UUID id, String actor);

    List<InventoryTransferResponse> transferInventory(TransferInventoryRequest request, String actor);

    List<InventoryTransferResponse> transferHistory(Pageable pageable);

    BranchStatisticsResponse statistics();
}
