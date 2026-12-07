package com.yashwanth.librarymanagement.modules.branch.repository;

import com.yashwanth.librarymanagement.modules.branch.entity.BranchStatus;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface LibraryBranchRepository extends JpaRepository<LibraryBranch, UUID>, JpaSpecificationExecutor<LibraryBranch> {
    boolean existsByBranchCodeIgnoreCaseAndDeletedFalse(String branchCode);

    Optional<LibraryBranch> findByBranchCodeIgnoreCaseAndDeletedFalse(String branchCode);

    long countByDeletedFalse();

    long countByStatusAndDeletedFalse(BranchStatus status);

    @Query("""
            select b.branchName, count(c.id)
            from LibraryBranch b left join BookCopy c on c.branch = b and c.deleted = false
            where b.deleted = false
            group by b.branchName
            order by count(c.id) desc
            """)
    List<Object[]> booksPerBranch();

    @Query("""
            select b.branchName, count(m.id)
            from LibraryBranch b left join Member m on m.homeBranch = b and m.deleted = false
            where b.deleted = false
            group by b.branchName
            order by count(m.id) desc
            """)
    List<Object[]> membersPerBranch();
}
