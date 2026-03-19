-- src/main/resources/data.sql
INSERT IGNORE INTO roles (role_name) VALUES ('ROLE_EMPLOYEE');
INSERT IGNORE INTO roles (role_name) VALUES ('ROLE_MANAGER');

--INSERT IGNORE INTO users (
--    user_id,
--    name,
--    email,
--    password,
--    enabled,
--    status,
--    created_at,
--    updated_at,
--    profile_image_url
--)
--VALUES (
--    'MANAGER_001',
--    'Manager',
--    'Vamshi224gvk@gmail.com',
--    NULL,
--    b'1',
--    'APPROVED',
--    NOW(6),
--    NULL,
--    NULL
--);
--
--INSERT IGNORE INTO user_roles (user_id, role_id)
--SELECT u.id, r.id
--FROM users u
--JOIN roles r ON r.role_name = 'ROLE_MANAGER'
--WHERE u.user_id = 'MANAGER_001';

