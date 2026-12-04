-- Creates the remaining service schemas (DB-per-service — no cross-schema joins).
-- alumora_auth + the 'alumora' user/password are created automatically by the
-- official mysql image from the MYSQL_DATABASE/MYSQL_USER/MYSQL_PASSWORD env
-- vars in docker-compose.yml before this script runs; here we just add the
-- other schemas and grant the same user access to them.
CREATE DATABASE IF NOT EXISTS alumora_student CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_alumni CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_connection CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_chat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_community CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_event CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_notification CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

GRANT ALL PRIVILEGES ON alumora_student.* TO 'alumora'@'%';
GRANT ALL PRIVILEGES ON alumora_alumni.* TO 'alumora'@'%';
GRANT ALL PRIVILEGES ON alumora_connection.* TO 'alumora'@'%';
GRANT ALL PRIVILEGES ON alumora_chat.* TO 'alumora'@'%';
GRANT ALL PRIVILEGES ON alumora_community.* TO 'alumora'@'%';
GRANT ALL PRIVILEGES ON alumora_event.* TO 'alumora'@'%';
GRANT ALL PRIVILEGES ON alumora_notification.* TO 'alumora'@'%';
GRANT ALL PRIVILEGES ON alumora_admin.* TO 'alumora'@'%';
FLUSH PRIVILEGES;
