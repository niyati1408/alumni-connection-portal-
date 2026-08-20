-- ============================================================
-- Alumora - Smart Alumni Networking Platform
-- Database bootstrap script (runs automatically in docker-compose)
-- Each microservice owns its own schema (database-per-service).
-- Tables are created automatically by Hibernate (ddl-auto: update);
-- this script only creates the schemas and the shared MySQL user.
-- ============================================================

CREATE DATABASE IF NOT EXISTS alumora_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_students CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_alumni CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_connections CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_chat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_posts CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_events CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_notifications CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS alumora_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- The application user (must match application.yml of every service)
CREATE USER IF NOT EXISTS 'alumora'@'%' IDENTIFIED BY 'alumora123';
GRANT ALL PRIVILEGES ON alumora_% . * TO 'alumora'@'%';
FLUSH PRIVILEGES;

-- NOTE: If you run MySQL WITHOUT docker, execute this file once as root:
--   mysql -u root -p < database/init.sql
-- Each service then creates its own tables on first startup.
