-- Script d'initialisation MySQL pour Global Job Finder
-- Crée les bases de données nécessaires pour les microservices

-- Base de données pour Auth Service
CREATE DATABASE IF NOT EXISTS auth_db;

-- Base de données pour Job Portal Service (déjà créée par MYSQL_DATABASE)
-- Mais on s'assure qu'elle existe
CREATE DATABASE IF NOT EXISTS job_portal_db;

-- Création de la table users pour auth_db
USE auth_db;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insérer des utilisateurs de test (mot de passe BCrypt pour 'test123' et 'admin123')
-- BCrypt hash pour 'test123': $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
-- BCrypt hash pour 'admin123': $2a$10$DOwdB8zJum7fXo1pZW9hWuaVNM1xC3DvGQqLqrQBhNjCvYqdP6bWO

INSERT IGNORE INTO users (full_name, email, password, role) VALUES
('Admin User', 'admin@globaljobfinder.com', '$2a$10$DOwdB8zJum7fXo1pZW9hWuaVNM1xC3DvGQqLqrQBhNjCvYqdP6bWO', 'ADMIN'),
('Test User', 'test@globaljobfinder.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'USER');

-- Afficher confirmation
SELECT 'Auth DB and users table created successfully!' AS Status;
