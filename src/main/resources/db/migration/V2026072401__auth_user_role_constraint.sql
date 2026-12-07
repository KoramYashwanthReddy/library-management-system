ALTER TABLE auth_users
    DROP CONSTRAINT IF EXISTS auth_users_role_check;

ALTER TABLE auth_users
    ADD CONSTRAINT auth_users_role_check
    CHECK (role IN (
        'SUPER_ADMIN',
        'SYSTEM_ADMIN',
        'ADMIN',
        'LIBRARY_ADMIN',
        'LIBRARIAN',
        'INVENTORY_MANAGER',
        'PROCUREMENT_MANAGER',
        'DIGITAL_LIBRARIAN',
        'AUDITOR',
        'FACULTY',
        'MEMBER'
    ));
