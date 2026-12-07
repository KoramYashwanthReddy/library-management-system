package com.yashwanth.librarymanagement.modules.search.engine;

import com.yashwanth.librarymanagement.modules.search.dto.request.AdvancedSearchRequest;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchResultItem;
import com.yashwanth.librarymanagement.modules.search.entity.SearchIndex;
import com.yashwanth.librarymanagement.modules.search.entity.SearchIndexStatus;
import com.yashwanth.librarymanagement.modules.search.entity.SearchModule;
import com.yashwanth.librarymanagement.modules.search.repository.SearchIndexRepository;
import com.yashwanth.librarymanagement.modules.search.util.SearchHighlighter;
import jakarta.persistence.EntityManager;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class JpaSearchEngine implements SearchEngine {
    private final EntityManager entityManager;
    private final SearchIndexRepository indexRepository;
    private final SearchHighlighter highlighter;

    @Override
    @Transactional(readOnly = true)
    public List<SearchResultItem> search(AdvancedSearchRequest request) {
        List<SearchResultItem> results = new ArrayList<>();
        SearchModule module = request.module() == null ? SearchModule.GLOBAL : request.module();
        if (module == SearchModule.GLOBAL || module == SearchModule.BOOK) {
            results.addAll(searchBooks(request));
        }
        if (module == SearchModule.GLOBAL || module == SearchModule.MEMBER) {
            results.addAll(searchMembers(request));
        }
        if (module == SearchModule.GLOBAL || module == SearchModule.AUTHOR) {
            results.addAll(searchAuthors(request));
        }
        if (module == SearchModule.GLOBAL || module == SearchModule.PUBLISHER) {
            results.addAll(searchPublishers(request));
        }
        return results.stream().sorted((a, b) -> Double.compare(b.score(), a.score())).toList();
    }

    @Override
    @Transactional
    public long reindex() {
        return reindex("BOOK") + reindex("MEMBER") + reindex("AUTHOR") + reindex("PUBLISHER");
    }

    @Override
    @Transactional
    public long reindex(String module) {
        return switch (module.toUpperCase(Locale.ROOT)) {
            case "BOOK" -> reindexBooks();
            case "MEMBER" -> reindexMembers();
            case "AUTHOR" -> reindexAuthors();
            case "PUBLISHER" -> reindexPublishers();
            default -> 0;
        };
    }

    private List<SearchResultItem> searchBooks(AdvancedSearchRequest request) {
        String jpql = """
                select b.id, b.title, coalesce(b.subtitle,''), coalesce(b.isbn13,''), coalesce(b.description,'')
                from Book b where b.deleted = false and (
                lower(b.title) like :q or lower(coalesce(b.subtitle,'')) like :q or lower(coalesce(b.isbn13,'')) like :q
                or lower(coalesce(b.description,'')) like :q)
                """;
        return entityManager.createQuery(jpql, Object[].class).setParameter("q", pattern(request)).setMaxResults(limit(request))
                .getResultList().stream().map(row -> item(SearchModule.BOOK, "Book", row[0], str(row[1]),
                        str(row[4]), request.keyword(), Map.of("subtitle", str(row[2]), "isbn13", str(row[3])))).toList();
    }

    private List<SearchResultItem> searchMembers(AdvancedSearchRequest request) {
        String jpql = """
                select m.id, m.fullName, m.email, coalesce(m.phoneNumber,''), m.memberCode
                from Member m where m.deleted = false and (
                lower(m.fullName) like :q or lower(m.email) like :q or lower(coalesce(m.phoneNumber,'')) like :q
                or lower(m.memberCode) like :q)
                """;
        return entityManager.createQuery(jpql, Object[].class).setParameter("q", pattern(request)).setMaxResults(limit(request))
                .getResultList().stream().map(row -> item(SearchModule.MEMBER, "Member", row[0], str(row[1]),
                        str(row[2]), request.keyword(), Map.of("phone", str(row[3]), "memberCode", str(row[4])))).toList();
    }

    private List<SearchResultItem> searchAuthors(AdvancedSearchRequest request) {
        String jpql = """
                select a.id, a.fullName, coalesce(a.penName,''), coalesce(a.biography,''), coalesce(a.nationality,'')
                from Author a where a.deleted = false and (
                lower(a.fullName) like :q or lower(coalesce(a.penName,'')) like :q or lower(coalesce(a.biography,'')) like :q)
                """;
        return entityManager.createQuery(jpql, Object[].class).setParameter("q", pattern(request)).setMaxResults(limit(request))
                .getResultList().stream().map(row -> item(SearchModule.AUTHOR, "Author", row[0], str(row[1]),
                        str(row[3]), request.keyword(), Map.of("penName", str(row[2]), "nationality", str(row[4])))).toList();
    }

    private List<SearchResultItem> searchPublishers(AdvancedSearchRequest request) {
        String jpql = """
                select p.id, p.name, coalesce(p.description,''), coalesce(p.email,''), coalesce(p.country,'')
                from Publisher p where p.deleted = false and (
                lower(p.name) like :q or lower(coalesce(p.description,'')) like :q or lower(coalesce(p.email,'')) like :q)
                """;
        return entityManager.createQuery(jpql, Object[].class).setParameter("q", pattern(request)).setMaxResults(limit(request))
                .getResultList().stream().map(row -> item(SearchModule.PUBLISHER, "Publisher", row[0], str(row[1]),
                        str(row[2]), request.keyword(), Map.of("email", str(row[3]), "country", str(row[4])))).toList();
    }

    private long reindexBooks() {
        return reindex("Book", "select b.id, concat(b.title,' ',coalesce(b.subtitle,''),' ',coalesce(b.isbn13,''),' ',coalesce(b.description,'')) from Book b where b.deleted=false");
    }

    private long reindexMembers() {
        return reindex("Member", "select m.id, concat(m.fullName,' ',m.email,' ',coalesce(m.phoneNumber,''),' ',m.memberCode) from Member m where m.deleted=false");
    }

    private long reindexAuthors() {
        return reindex("Author", "select a.id, concat(a.fullName,' ',coalesce(a.penName,''),' ',coalesce(a.biography,'')) from Author a where a.deleted=false");
    }

    private long reindexPublishers() {
        return reindex("Publisher", "select p.id, concat(p.name,' ',coalesce(p.description,''),' ',coalesce(p.email,'')) from Publisher p where p.deleted=false");
    }

    private long reindex(String entityType, String jpql) {
        List<Object[]> rows = entityManager.createQuery(jpql, Object[].class).getResultList();
        rows.forEach(row -> {
            String entityId = String.valueOf(row[0]);
            SearchIndex index = indexRepository.findByEntityTypeAndEntityId(entityType, entityId)
                    .orElseGet(() -> SearchIndex.builder().entityType(entityType).entityId(entityId).build());
            index.setSearchText(str(row[1]));
            index.setLanguage("en");
            index.setLastIndexed(Instant.now());
            index.setStatus(SearchIndexStatus.INDEXED);
            indexRepository.save(index);
        });
        return rows.size();
    }

    private SearchResultItem item(SearchModule module, String entityType, Object entityId, String title, String summary,
            String keyword, Map<String, Object> metadata) {
        String content = (title + " " + summary).trim();
        return new SearchResultItem(module, entityType, String.valueOf(entityId), title, summary, score(content, keyword),
                new LinkedHashMap<>(metadata), highlighter.highlight(content, keyword));
    }

    private double score(String content, String keyword) {
        String lower = content.toLowerCase(Locale.ROOT);
        String term = keyword.toLowerCase(Locale.ROOT);
        if (lower.equals(term)) {
            return 100;
        }
        if (lower.startsWith(term)) {
            return 75;
        }
        return lower.contains(term) ? 50 : 1;
    }

    private String pattern(AdvancedSearchRequest request) {
        String keyword = request.keyword().toLowerCase(Locale.ROOT);
        if (request.exact() || request.phrase()) {
            return keyword;
        }
        if (request.prefix()) {
            return keyword + "%";
        }
        return "%" + keyword.replace("*", "%") + "%";
    }

    private int limit(AdvancedSearchRequest request) {
        int page = Math.max(request.page(), 0);
        int size = request.size() <= 0 ? 20 : Math.min(request.size(), 100);
        return (page + 1) * size;
    }

    private String str(Object value) {
        return value == null ? "" : String.valueOf(value);
    }
}
