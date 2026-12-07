package com.yashwanth.librarymanagement.modules.iam.config;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthRole;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchStatus;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchType;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import com.yashwanth.librarymanagement.modules.branch.repository.LibraryBranchRepository;
import com.yashwanth.librarymanagement.modules.iam.entity.Permission;
import com.yashwanth.librarymanagement.modules.iam.entity.PermissionCategory;
import com.yashwanth.librarymanagement.modules.iam.entity.Role;
import com.yashwanth.librarymanagement.modules.iam.repository.PermissionRepository;
import com.yashwanth.librarymanagement.modules.iam.repository.RoleRepository;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class IamBootstrapConfiguration {
    private static final String DEFAULT_BRANCH_CODE = "MAIN";
    private static final String DEFAULT_SUPER_ADMIN_USERNAME = "superadmin";
    private static final String DEFAULT_SUPER_ADMIN_EMAIL = "admin@library.com";

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final AuthUserRepository userRepository;
    private final LibraryBranchRepository branchRepository;
    private final PasswordEncoder passwordEncoder;
    private final PlatformTransactionManager transactionManager;

    @Bean
    ApplicationRunner iamDefaultsInitializer() {
        return args -> new TransactionTemplate(transactionManager).executeWithoutResult(status -> initializeDefaults());
    }

    @Transactional
    void initializeDefaults() {
        Map<PermissionCategory, Set<Permission>> permissions = ensureEnterprisePermissions();
        List<Permission> allPermissions = permissions.values().stream().flatMap(Set::stream).distinct().toList();
        ensureRole("SUPER_ADMIN", "Super Administrator", 100, allPermissions);
        ensureRole("SYSTEM_ADMIN", "System Administrator", 90, permissionsFor(permissions,
                PermissionCategory.USER_MANAGEMENT, PermissionCategory.ROLE_MANAGEMENT, PermissionCategory.PERMISSION_MANAGEMENT,
                PermissionCategory.BRANCH_MANAGEMENT, PermissionCategory.SYSTEM, PermissionCategory.REPORTING,
                PermissionCategory.MONITORING, PermissionCategory.INTEGRATION));
        ensureRole("ADMIN", "Administrator", 80, permissionsFor(permissions,
                PermissionCategory.USER_MANAGEMENT, PermissionCategory.BRANCH_MANAGEMENT, PermissionCategory.LIBRARY_OPERATIONS));
        ensureRole("LIBRARY_ADMIN", "Library Administrator", 80, permissionsFor(permissions,
                PermissionCategory.USER_MANAGEMENT, PermissionCategory.MEMBER_MANAGEMENT, PermissionCategory.CATALOG,
                PermissionCategory.CIRCULATION, PermissionCategory.INVENTORY, PermissionCategory.PROCUREMENT,
                PermissionCategory.DIGITAL_LIBRARY, PermissionCategory.REPORTING, PermissionCategory.BRANCH_MANAGEMENT));
        ensureRole("LIBRARIAN", "Librarian", 60, permissionsFor(permissions,
                PermissionCategory.CATALOG, PermissionCategory.CIRCULATION, PermissionCategory.RESERVATION,
                PermissionCategory.MEMBER_MANAGEMENT, PermissionCategory.FINE_MANAGEMENT));
        ensureRole("PROCUREMENT_MANAGER", "Procurement Manager", 55, permissionsFor(permissions, PermissionCategory.PROCUREMENT));
        ensureRole("INVENTORY_MANAGER", "Inventory Manager", 55, permissionsFor(permissions, PermissionCategory.INVENTORY));
        ensureRole("DIGITAL_LIBRARIAN", "Digital Librarian", 55, permissionsFor(permissions, PermissionCategory.DIGITAL_LIBRARY));
        ensureRole("AUDITOR", "Auditor", 50, permissionsFor(permissions, PermissionCategory.AUDIT_COMPLIANCE, PermissionCategory.REPORTING));
        ensureRole("FACULTY", "Faculty", 40, permissionsFor(permissions,
                PermissionCategory.SEARCH, PermissionCategory.DIGITAL_LIBRARY, PermissionCategory.RESERVATION));
        ensureRole("MEMBER", "Member", 10, permissionsFor(permissions,
                PermissionCategory.SEARCH, PermissionCategory.DIGITAL_LIBRARY, PermissionCategory.RESERVATION));
        LibraryBranch defaultBranch = ensureDefaultBranch();
        ensureDefaultSuperAdmin(defaultBranch);
    }

    private Map<PermissionCategory, Set<Permission>> ensureEnterprisePermissions() {
        Map<PermissionCategory, Set<Permission>> permissions = new EnumMap<>(PermissionCategory.class);
        for (PermissionCategory category : PermissionCategory.values()) {
            permissions.put(category, new LinkedHashSet<>());
        }
        addPermissions(permissions, PermissionCategory.USER_MANAGEMENT, "USER",
                "CREATE", "VIEW", "UPDATE", "DELETE", "ACTIVATE", "DEACTIVATE", "SUSPEND", "UNLOCK", "RESET_PASSWORD",
                "ASSIGN_ROLE", "ASSIGN_BRANCH", "SEARCH", "EXPORT", "IMPORT", "APPROVE", "REJECT");
        addPermissions(permissions, PermissionCategory.ROLE_MANAGEMENT, "ROLE",
                "CREATE", "VIEW", "UPDATE", "DELETE", "CLONE", "ENABLE", "DISABLE", "ASSIGN_PERMISSION", "EXPORT");
        addPermissions(permissions, PermissionCategory.PERMISSION_MANAGEMENT, "PERMISSION",
                "CREATE", "VIEW", "UPDATE", "DELETE", "ASSIGN", "EXPORT", "SYNC");
        addPermissions(permissions, PermissionCategory.AUTHENTICATION, "AUTH",
                "LOGIN", "LOGOUT", "REFRESH_TOKEN", "FORGOT_PASSWORD", "RESET_PASSWORD", "CHANGE_PASSWORD", "VERIFY_EMAIL",
                "MANAGE_SESSION", "LOGOUT_ALL_DEVICES", "MFA_ENROLL", "MFA_DISABLE");
        addPermissions(permissions, PermissionCategory.MEMBER_MANAGEMENT, "MEMBER",
                "CREATE", "VIEW", "UPDATE", "DELETE", "APPROVE", "REJECT", "ACTIVATE", "DEACTIVATE", "IMPORT", "EXPORT");
        addPermissions(permissions, PermissionCategory.LIBRARY_OPERATIONS, "BOOK",
                "CREATE", "VIEW", "UPDATE", "DELETE", "IMPORT", "EXPORT", "APPROVE", "CLASSIFY", "TAG", "MANAGE_COPY");
        addPermissions(permissions, PermissionCategory.LIBRARY_OPERATIONS, "CIRCULATION",
                "ISSUE", "RETURN", "RENEW", "OVERRIDE", "VIEW", "EXPORT", "MANAGE_QUEUE", "WAIVE_RULE");
        addPermissions(permissions, PermissionCategory.LIBRARY_OPERATIONS, "RESERVATION",
                "CREATE", "VIEW", "UPDATE", "CANCEL", "FULFILL", "EXPIRE", "EXPORT");
        addPermissions(permissions, PermissionCategory.LIBRARY_OPERATIONS, "FINE",
                "GENERATE", "VIEW", "UPDATE", "WAIVE", "PAYMENT_RECEIVE", "REFUND", "EXPORT");
        addPermissions(permissions, PermissionCategory.LIBRARY_OPERATIONS, "PROCUREMENT",
                "CREATE", "VIEW", "UPDATE", "DELETE", "APPROVE", "REJECT", "RECEIVE", "EXPORT");
        addPermissions(permissions, PermissionCategory.LIBRARY_OPERATIONS, "INVENTORY",
                "VIEW", "UPDATE", "AUDIT", "TRANSFER", "DISPOSE", "RECONCILE", "EXPORT");
        addPermissions(permissions, PermissionCategory.LIBRARY_OPERATIONS, "DIGITAL_LIBRARY",
                "UPLOAD", "VIEW", "UPDATE", "DELETE", "BORROW", "RETURN", "DOWNLOAD", "STREAM_RESOURCE", "MANAGE_LICENSE",
                "MANAGE_COLLECTION", "ANNOTATE", "BOOKMARK");
        addPermissions(permissions, PermissionCategory.SYSTEM, "AUDIT",
                "VIEW", "SEARCH", "EXPORT", "STATISTICS", "SECURITY_VIEW", "COMPLIANCE_REPORT");
        addPermissions(permissions, PermissionCategory.REPORTING, "REPORT",
                "VIEW", "CREATE", "EXPORT", "SCHEDULE", "DELETE", "DASHBOARD_VIEW");
        addPermissions(permissions, PermissionCategory.SYSTEM, "BACKUP",
                "DATABASE", "VIEW", "CREATE", "DOWNLOAD", "RESTORE_DATABASE", "SCHEDULE", "VERIFY");
        addPermissions(permissions, PermissionCategory.SYSTEM, "MONITORING",
                "VIEW", "LOG_VIEW", "METRIC_VIEW", "ALERT_MANAGE", "HEALTH_VIEW");
        addPermissions(permissions, PermissionCategory.SYSTEM, "API",
                "MANAGEMENT", "CLIENT_CREATE", "CLIENT_UPDATE", "KEY_ROTATE", "WEBHOOK_MANAGE", "USAGE_VIEW");
        addPermissions(permissions, PermissionCategory.LIBRARY_OPERATIONS, "BRANCH",
                "CREATE", "VIEW", "UPDATE", "DELETE", "ASSIGN_ADMIN", "ASSIGN_USER", "EXPORT");
        addPermissions(permissions, PermissionCategory.SYSTEM, "ADMINISTRATION",
                "SETTINGS_VIEW", "SETTINGS_UPDATE", "POLICY_VIEW", "POLICY_UPDATE", "TENANT_VIEW", "TENANT_UPDATE",
                "ANNOUNCEMENT_CREATE", "ANNOUNCEMENT_UPDATE", "ANNOUNCEMENT_DELETE", "HOLIDAY_MANAGE",
                "CALENDAR_MANAGE", "REFERENCE_DATA_MANAGE", "WORKFLOW_MANAGE", "APPROVAL_POLICY_MANAGE");
        addPermissions(permissions, PermissionCategory.LIBRARY_OPERATIONS, "ASSET",
                "UPLOAD", "VIEW", "UPDATE", "DELETE", "RESTORE", "DOWNLOAD", "PREVIEW", "VERSION_VIEW",
                "VERSION_RESTORE", "METADATA_UPDATE", "VISIBILITY_UPDATE", "SCAN_RESULT_VIEW", "DUPLICATE_REVIEW",
                "STORAGE_REPORT", "LIFECYCLE_MANAGE");
        addPermissions(permissions, PermissionCategory.SYSTEM, "NOTIFICATION",
                "CREATE", "VIEW", "UPDATE", "DELETE", "SEND", "SCHEDULE", "TEMPLATE_CREATE", "TEMPLATE_UPDATE",
                "TEMPLATE_DELETE", "DELIVERY_VIEW", "PREFERENCE_MANAGE", "BROADCAST", "RETRY");
        addPermissions(permissions, PermissionCategory.LIBRARY_OPERATIONS, "LIBRARY",
                "OPEN_DAY", "CLOSE_DAY", "COUNTER_ASSIGN", "QUEUE_MANAGE", "ROOM_BOOKING_MANAGE",
                "VISITOR_MANAGE", "EVENT_CREATE", "EVENT_UPDATE", "EVENT_CANCEL", "NOTICE_MANAGE",
                "SERVICE_DESK_VIEW", "SERVICE_DESK_UPDATE");
        addPermissions(permissions, PermissionCategory.SYSTEM, "SYSTEM",
                "SETTINGS", "CONFIGURATION_CHANGE", "MAINTENANCE", "LICENSE_VIEW", "SECURITY_POLICY_MANAGE");
        addPermissions(permissions, PermissionCategory.LIBRARY_OPERATIONS, "SEARCH",
                "GLOBAL", "ADVANCED", "REINDEX", "SUGGESTION_VIEW");
        return permissions;
    }

    private void addPermissions(Map<PermissionCategory, Set<Permission>> permissions, PermissionCategory category,
            String prefix, String... actions) {
        Arrays.stream(actions)
                .map(action -> ensurePermission(prefix + "_" + action, title(prefix + " " + action), category))
                .forEach(permission -> permissions.get(category).add(permission));
    }

    private List<Permission> permissionsFor(Map<PermissionCategory, Set<Permission>> permissions, PermissionCategory... categories) {
        return Arrays.stream(categories)
                .flatMap(category -> permissions.getOrDefault(category, Set.of()).stream())
                .distinct()
                .toList();
    }

    private Permission ensurePermission(String code, String name, PermissionCategory category) {
        return permissionRepository.findByCodeIgnoreCaseAndDeletedFalse(code).orElseGet(() -> {
            Permission permission = Permission.builder()
                    .code(code)
                    .name(name)
                    .category(category)
                    .description("System permission: " + name)
                    .createdBy("system")
                    .updatedBy("system")
                    .build();
            log.info("Bootstrapping permission {}", code);
            return permissionRepository.save(permission);
        });
    }

    private Role ensureRole(String code, String name, int hierarchyLevel, List<Permission> permissions) {
        return roleRepository.findByCodeIgnoreCaseAndDeletedFalse(code).map(role -> {
            role.setSystemRole(true);
            role.setEnabled(true);
            role.setHierarchyLevel(hierarchyLevel);
            role.setPermissions(new LinkedHashSet<>(permissions));
            role.setUpdatedBy("system");
            return roleRepository.save(role);
        }).orElseGet(() -> {
            Role role = Role.builder()
                    .code(code)
                    .name(name)
                    .description("Default system role: " + name)
                    .systemRole(true)
                    .enabled(true)
                    .hierarchyLevel(hierarchyLevel)
                    .permissions(new LinkedHashSet<>(permissions))
                    .createdBy("system")
                    .updatedBy("system")
                    .build();
            log.info("Bootstrapping role {}", code);
            return roleRepository.save(role);
        });
    }

    private LibraryBranch ensureDefaultBranch() {
        return branchRepository.findByBranchCodeIgnoreCaseAndDeletedFalse(DEFAULT_BRANCH_CODE).orElseGet(() -> {
            LibraryBranch branch = LibraryBranch.builder()
                    .branchCode(DEFAULT_BRANCH_CODE)
                    .branchName("Main Library")
                    .shortName("Main")
                    .branchType(BranchType.CENTRAL_LIBRARY)
                    .email("library@library.com")
                    .phone("+10000000000")
                    .addressLine1("Default Library Campus")
                    .city("Default City")
                    .state("Default State")
                    .country("India")
                    .postalCode("000000")
                    .timezone("Asia/Kolkata")
                    .status(BranchStatus.ACTIVE)
                    .createdBy("system")
                    .updatedBy("system")
                    .build();
            log.info("Bootstrapping default branch {}", DEFAULT_BRANCH_CODE);
            return branchRepository.save(branch);
        });
    }

    private void ensureDefaultSuperAdmin(LibraryBranch defaultBranch) {
        Role superAdminRole = roleRepository.findByCodeIgnoreCaseAndDeletedFalse("SUPER_ADMIN")
                .orElseThrow(() -> new IllegalStateException("SUPER_ADMIN role was not bootstrapped"));
        userRepository.findByUsernameIgnoreCase(DEFAULT_SUPER_ADMIN_USERNAME)
                .or(() -> userRepository.findByEmailIgnoreCase(DEFAULT_SUPER_ADMIN_EMAIL))
                .ifPresentOrElse(user -> {
                    user.setUsername(DEFAULT_SUPER_ADMIN_USERNAME);
                    user.setEmail(DEFAULT_SUPER_ADMIN_EMAIL);
                    user.setFullName(user.getFullName() == null || user.getFullName().isBlank()
                            ? "Default Super Administrator" : user.getFullName());
                    user.setEmployeeMemberId(user.getEmployeeMemberId() == null || user.getEmployeeMemberId().isBlank()
                            ? "SYS-SUPER-ADMIN" : user.getEmployeeMemberId());
                    user.setRole(AuthRole.SUPER_ADMIN);
                    user.getRoles().add(superAdminRole);
                    user.getBranches().add(defaultBranch);
                    user.setStatus(UserStatus.ACTIVE);
                    user.setEnabled(true);
                    user.setAccountNonLocked(true);
                    user.setAccountNonExpired(true);
                    user.setEmailVerified(true);
                    user.setUpdatedBy("system");
                    userRepository.save(user);
                    log.warn("Repaired default SUPER_ADMIN account username={} email={}",
                            DEFAULT_SUPER_ADMIN_USERNAME, DEFAULT_SUPER_ADMIN_EMAIL);
                }, () -> createDefaultSuperAdmin(defaultBranch, superAdminRole));
    }

    private void createDefaultSuperAdmin(LibraryBranch defaultBranch, Role superAdminRole) {
        AuthUser user = AuthUser.builder()
                .username(DEFAULT_SUPER_ADMIN_USERNAME)
                .email(DEFAULT_SUPER_ADMIN_EMAIL)
                .fullName("Default Super Administrator")
                .employeeMemberId("SYS-SUPER-ADMIN")
                .password(passwordEncoder.encode("ChangeMe@123"))
                .role(AuthRole.SUPER_ADMIN)
                .roles(new LinkedHashSet<>(List.of(superAdminRole)))
                .branches(new LinkedHashSet<>(List.of(defaultBranch)))
                .status(UserStatus.ACTIVE)
                .enabled(true)
                .accountNonLocked(true)
                .accountNonExpired(true)
                .credentialsNonExpired(false)
                .passwordChangeRequired(true)
                .profileCompletionRequired(true)
                .emailVerified(true)
                .createdBy("system")
                .updatedBy("system")
                .build();
        userRepository.save(user);
        log.warn("Bootstrapped default SUPER_ADMIN username={} email={}; temporary password must be changed on first login",
                DEFAULT_SUPER_ADMIN_USERNAME, DEFAULT_SUPER_ADMIN_EMAIL);
    }

    private String title(String value) {
        String lower = value.replace('_', ' ').toLowerCase();
        StringBuilder builder = new StringBuilder(lower.length());
        boolean capitalize = true;
        for (char ch : lower.toCharArray()) {
            builder.append(capitalize ? Character.toUpperCase(ch) : ch);
            capitalize = ch == ' ';
        }
        return builder.toString();
    }
}
