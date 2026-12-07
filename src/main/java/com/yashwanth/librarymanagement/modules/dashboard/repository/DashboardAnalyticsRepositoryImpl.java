package com.yashwanth.librarymanagement.modules.dashboard.repository;

import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.dashboard.dto.request.DashboardFilterRequest;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.ActivityResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.AnalyticsResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.TrendResponse;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationPriority;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Repository;

@Repository
public class DashboardAnalyticsRepositoryImpl implements DashboardAnalyticsRepository {
    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<TrendResponse.TrendPoint> issueTrend(DashboardFilterRequest filter) {
        return dateCountTrend("""
                select t.issueDate, count(t.id)
                from CirculationTransaction t
                join t.book b
                join t.member m
                where t.deleted = false and t.issueDate between :from and :to
                and (:categoryId is null or b.category.id = :categoryId)
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by t.issueDate
                order by t.issueDate
                """, filter);
    }

    @Override
    public List<TrendResponse.TrendPoint> returnTrend(DashboardFilterRequest filter) {
        return dateCountTrend("""
                select t.returnDate, count(t.id)
                from CirculationTransaction t
                join t.book b
                join t.member m
                where t.deleted = false and t.returnDate between :from and :to
                and (:categoryId is null or b.category.id = :categoryId)
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by t.returnDate
                order by t.returnDate
                """, filter);
    }

    @Override
    public List<TrendResponse.TrendPoint> reservationTrend(DashboardFilterRequest filter) {
        return dateCountTrend("""
                select r.reservationDate, count(r.id)
                from Reservation r
                join r.book b
                join r.member m
                where r.deleted = false and r.reservationDate between :from and :to
                and (:categoryId is null or b.category.id = :categoryId)
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by r.reservationDate
                order by r.reservationDate
                """, filter);
    }

    @Override
    public List<TrendResponse.TrendPoint> fineCollectionTrend(DashboardFilterRequest filter) {
        return moneyTrend("""
                select f.paidDate, coalesce(sum(f.paidAmount), 0)
                from Fine f
                join f.member m
                where f.deleted = false and f.paidDate between :from and :to
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by f.paidDate
                order by f.paidDate
                """, filter);
    }

    @Override
    public List<TrendResponse.TrendPoint> membershipGrowthTrend(DashboardFilterRequest filter) {
        Instant from = filter.effectiveFrom().atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant to = filter.effectiveTo().plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        List<Object[]> rows = entityManager.createQuery("""
                select cast(m.createdAt as localdate), count(m.id)
                from Member m
                where m.deleted = false and m.createdAt >= :from and m.createdAt < :to
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by cast(m.createdAt as localdate)
                order by cast(m.createdAt as localdate)
                """, Object[].class)
                .setParameter("from", from)
                .setParameter("to", to)
                .setParameter("departmentFilter", hasDepartment(filter))
                .setParameter("department", normalizedDepartment(filter))
                .setParameter("memberType", filter.memberType())
                .getResultList();
        return toTrendPoints(rows);
    }

    @Override
    public List<TrendResponse.TrendPoint> inventoryGrowthTrend(DashboardFilterRequest filter) {
        Instant from = filter.effectiveFrom().atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant to = filter.effectiveTo().plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        List<Object[]> rows = entityManager.createQuery("""
                select cast(c.createdAt as localdate), count(c.id)
                from BookCopy c
                join c.book b
                where c.deleted = false and c.createdAt >= :from and c.createdAt < :to
                and (:categoryId is null or b.category.id = :categoryId)
                and (:bookStatus is null or c.status = :bookStatus)
                and (:librarySectionFilter = false or lower(c.shelf) = :librarySection)
                group by cast(c.createdAt as localdate)
                order by cast(c.createdAt as localdate)
                """, Object[].class)
                .setParameter("from", from)
                .setParameter("to", to)
                .setParameter("categoryId", filter.categoryId())
                .setParameter("bookStatus", filter.bookStatus())
                .setParameter("librarySectionFilter", hasLibrarySection(filter))
                .setParameter("librarySection", normalizedLibrarySection(filter))
                .getResultList();
        return toTrendPoints(rows);
    }

    @Override
    public List<AnalyticsResponse.RankedItem> mostBorrowedBooks(DashboardFilterRequest filter, int limit) {
        return ranked("""
                select b.id, b.code, b.title, count(t.id), 'borrows'
                from CirculationTransaction t join t.book b join t.member m
                where t.deleted = false and t.issueDate between :from and :to
                and (:categoryId is null or b.category.id = :categoryId)
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by b.id, b.code, b.title
                order by count(t.id) desc
                """, filter, limit);
    }

    @Override
    public List<AnalyticsResponse.RankedItem> leastBorrowedBooks(DashboardFilterRequest filter, int limit) {
        return ranked("""
                select b.id, b.code, b.title, count(t.id), 'borrows'
                from CirculationTransaction t join t.book b join t.member m
                where t.deleted = false and t.issueDate between :from and :to
                and (:categoryId is null or b.category.id = :categoryId)
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by b.id, b.code, b.title
                order by count(t.id) asc
                """, filter, limit);
    }

    @Override
    public List<AnalyticsResponse.RankedItem> popularCategories(DashboardFilterRequest filter, int limit) {
        return ranked("""
                select cat.id, cat.code, cat.name, count(t.id), 'borrows'
                from CirculationTransaction t join t.book b join b.category cat join t.member m
                where t.deleted = false and t.issueDate between :from and :to
                and (:categoryId is null or cat.id = :categoryId)
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by cat.id, cat.code, cat.name
                order by count(t.id) desc
                """, filter, limit);
    }

    @Override
    public List<AnalyticsResponse.RankedItem> popularAuthors(DashboardFilterRequest filter, int limit) {
        return ranked("""
                select a.id, null, a.fullName, count(t.id), 'borrows'
                from CirculationTransaction t join t.book b join b.authors a join t.member m
                where t.deleted = false and t.issueDate between :from and :to
                and (:categoryId is null or b.category.id = :categoryId)
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by a.id, a.fullName
                order by count(t.id) desc
                """, filter, limit);
    }

    @Override
    public List<AnalyticsResponse.RankedItem> topMembers(DashboardFilterRequest filter, int limit) {
        return ranked("""
                select m.id, m.memberCode, m.fullName, count(t.id), 'borrows'
                from CirculationTransaction t join t.member m join t.book b
                where t.deleted = false and t.issueDate between :from and :to
                and (:categoryId is null or b.category.id = :categoryId)
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by m.id, m.memberCode, m.fullName
                order by count(t.id) desc
                """, filter, limit);
    }

    @Override
    public List<AnalyticsResponse.RankedItem> inactiveMembers(int limit) {
        return entityManager.createQuery("""
                select m.id, m.memberCode, m.fullName, m.currentBorrowCount, 'current borrows'
                from Member m
                where m.deleted = false and m.status <> com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus.ACTIVE
                order by m.updatedAt desc
                """, Object[].class).setMaxResults(limit).getResultList().stream().map(this::rankedItem).toList();
    }

    @Override
    public List<AnalyticsResponse.RankedItem> booksNeverBorrowed(int limit) {
        return entityManager.createQuery("""
                select b.id, b.code, b.title, 0, 'borrows'
                from Book b
                where b.deleted = false and not exists (
                    select 1 from CirculationTransaction t where t.book = b and t.deleted = false
                )
                order by b.createdAt desc
                """, Object[].class).setMaxResults(limit).getResultList().stream().map(this::rankedItem).toList();
    }

    @Override
    public List<AnalyticsResponse.RankedItem> frequentlyOverdueMembers(DashboardFilterRequest filter, int limit) {
        return ranked("""
                select m.id, m.memberCode, m.fullName, count(t.id), 'overdues'
                from CirculationTransaction t join t.member m join t.book b
                where t.deleted = false and t.dueDate between :from and :to
                and t.transactionStatus in (com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus.OVERDUE,
                    com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus.ISSUED,
                    com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus.RENEWED)
                and t.dueDate < current_date
                and (:categoryId is null or b.category.id = :categoryId)
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by m.id, m.memberCode, m.fullName
                order by count(t.id) desc
                """, filter, limit);
    }

    @Override
    public List<AnalyticsResponse.RankedItem> frequentlyLostBooks(DashboardFilterRequest filter, int limit) {
        return ranked("""
                select b.id, b.code, b.title, count(t.id), 'lost'
                from CirculationTransaction t join t.book b join t.member m
                where t.deleted = false and t.transactionStatus = com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus.LOST
                and t.issueDate between :from and :to
                and (:categoryId is null or b.category.id = :categoryId)
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                group by b.id, b.code, b.title
                order by count(t.id) desc
                """, filter, limit);
    }

    @Override
    public List<AnalyticsResponse.RankedItem> inventoryAging(int limit) {
        return entityManager.createQuery("""
                select b.id, b.code, b.title, avg(datediff(day, c.acquisitionDate, current_date)), 'average age days'
                from BookCopy c join c.book b
                where c.deleted = false and c.acquisitionDate is not null
                group by b.id, b.code, b.title
                order by avg(datediff(day, c.acquisitionDate, current_date)) desc
                """, Object[].class).setMaxResults(limit).getResultList().stream().map(this::rankedItem).toList();
    }

    @Override
    public List<ActivityResponse.ActivityItem> recentRegistrations(int limit) {
        return entityManager.createQuery("""
                select m.id, 'MEMBER_REGISTERED', m.fullName, m.memberCode, m.createdAt, 'INFO'
                from Member m where m.deleted = false order by m.createdAt desc
                """, Object[].class).setMaxResults(limit).getResultList().stream().map(this::activityItem).toList();
    }

    @Override
    public List<ActivityResponse.ActivityItem> recentIssues(int limit) {
        return entityManager.createQuery("""
                select t.id, 'BOOK_ISSUED', b.title, concat(m.fullName, ' borrowed ', b.code), t.createdAt, 'INFO'
                from CirculationTransaction t join t.book b join t.member m
                where t.deleted = false order by t.createdAt desc
                """, Object[].class).setMaxResults(limit).getResultList().stream().map(this::activityItem).toList();
    }

    @Override
    public List<ActivityResponse.ActivityItem> recentReturns(int limit) {
        return entityManager.createQuery("""
                select t.id, 'BOOK_RETURNED', b.title, concat(m.fullName, ' returned ', b.code), t.updatedAt, 'INFO'
                from CirculationTransaction t join t.book b join t.member m
                where t.deleted = false and t.returnDate is not null order by t.updatedAt desc
                """, Object[].class).setMaxResults(limit).getResultList().stream().map(this::activityItem).toList();
    }

    @Override
    public List<ActivityResponse.ActivityItem> recentReservations(int limit) {
        return entityManager.createQuery("""
                select r.id, 'RESERVATION', b.title, concat(m.fullName, ' reserved ', b.code), r.createdAt, 'INFO'
                from Reservation r join r.book b join r.member m
                where r.deleted = false order by r.createdAt desc
                """, Object[].class).setMaxResults(limit).getResultList().stream().map(this::activityItem).toList();
    }

    @Override
    public List<ActivityResponse.ActivityItem> recentPayments(int limit) {
        return entityManager.createQuery("""
                select p.id, 'PAYMENT', p.receiptNumber, concat(m.fullName, ' paid ', str(p.amount)), p.createdAt, 'INFO'
                from Payment p join p.member m order by p.createdAt desc
                """, Object[].class).setMaxResults(limit).getResultList().stream().map(this::activityItem).toList();
    }

    @Override
    public List<ActivityResponse.ActivityItem> criticalNotifications(int limit) {
        return entityManager.createQuery("""
                select n.id, 'NOTIFICATION', n.subject, n.message, n.createdAt, 'CRITICAL'
                from Notification n
                where n.priority = :priority or n.status = com.yashwanth.librarymanagement.modules.notification.entity.NotificationStatus.FAILED
                order by n.createdAt desc
                """, Object[].class)
                .setParameter("priority", NotificationPriority.URGENT)
                .setMaxResults(limit)
                .getResultList()
                .stream()
                .map(this::activityItem)
                .toList();
    }

    @Override
    public BigDecimal paymentRevenue(DashboardFilterRequest filter) {
        return entityManager.createQuery("""
                select coalesce(sum(p.amount), 0)
                from Payment p join p.member m
                where p.paymentDate between :from and :to
                and (:departmentFilter = false or lower(m.department) = :department)
                and (:memberType is null or m.memberType = :memberType)
                """, BigDecimal.class)
                .setParameter("from", filter.effectiveFrom())
                .setParameter("to", filter.effectiveTo())
                .setParameter("departmentFilter", hasDepartment(filter))
                .setParameter("department", normalizedDepartment(filter))
                .setParameter("memberType", filter.memberType())
                .getSingleResult();
    }

    private List<TrendResponse.TrendPoint> dateCountTrend(String jpql, DashboardFilterRequest filter) {
        List<Object[]> rows = applyCommonFilters(entityManager.createQuery(jpql, Object[].class), filter).getResultList();
        return toTrendPoints(rows);
    }

    private List<TrendResponse.TrendPoint> moneyTrend(String jpql, DashboardFilterRequest filter) {
        List<Object[]> rows = entityManager.createQuery(jpql, Object[].class)
                .setParameter("from", filter.effectiveFrom())
                .setParameter("to", filter.effectiveTo())
                .setParameter("departmentFilter", hasDepartment(filter))
                .setParameter("department", normalizedDepartment(filter))
                .setParameter("memberType", filter.memberType())
                .getResultList();
        return toTrendPoints(rows);
    }

    private List<AnalyticsResponse.RankedItem> ranked(String jpql, DashboardFilterRequest filter, int limit) {
        return applyCommonFilters(entityManager.createQuery(jpql, Object[].class), filter)
                .setMaxResults(limit)
                .getResultList()
                .stream()
                .map(this::rankedItem)
                .toList();
    }

    private TypedQuery<Object[]> applyCommonFilters(TypedQuery<Object[]> query, DashboardFilterRequest filter) {
        return query.setParameter("from", filter.effectiveFrom())
                .setParameter("to", filter.effectiveTo())
                .setParameter("categoryId", filter.categoryId())
                .setParameter("departmentFilter", hasDepartment(filter))
                .setParameter("department", normalizedDepartment(filter))
                .setParameter("memberType", filter.memberType());
    }

    private List<TrendResponse.TrendPoint> toTrendPoints(List<Object[]> rows) {
        return rows.stream()
                .map(row -> new TrendResponse.TrendPoint((LocalDate) row[0], ((LocalDate) row[0]).toString(), number(row[1])))
                .toList();
    }

    private AnalyticsResponse.RankedItem rankedItem(Object[] row) {
        return new AnalyticsResponse.RankedItem((UUID) row[0], (String) row[1], (String) row[2], number(row[3]), (String) row[4]);
    }

    private ActivityResponse.ActivityItem activityItem(Object[] row) {
        return new ActivityResponse.ActivityItem((UUID) row[0], (String) row[1], (String) row[2], (String) row[3],
                (Instant) row[4], (String) row[5]);
    }

    private BigDecimal number(Object value) {
        if (value instanceof BigDecimal decimal) {
            return decimal;
        }
        if (value instanceof Number number) {
            return BigDecimal.valueOf(number.doubleValue()).setScale(0, java.math.RoundingMode.HALF_UP);
        }
        return BigDecimal.ZERO;
    }

    @SuppressWarnings("unused")
    private long daysSince(LocalDate date) {
        return date == null ? 0 : ChronoUnit.DAYS.between(date, LocalDate.now());
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private boolean hasDepartment(DashboardFilterRequest filter) {
        return blankToNull(filter.department()) != null;
    }

    private String normalizedDepartment(DashboardFilterRequest filter) {
        String department = blankToNull(filter.department());
        return department == null ? "" : department.toLowerCase();
    }

    private boolean hasLibrarySection(DashboardFilterRequest filter) {
        return blankToNull(filter.librarySection()) != null;
    }

    private String normalizedLibrarySection(DashboardFilterRequest filter) {
        String librarySection = blankToNull(filter.librarySection());
        return librarySection == null ? "" : librarySection.toLowerCase();
    }
}
