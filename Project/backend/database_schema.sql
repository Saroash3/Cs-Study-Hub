-- CS Study Hub Database Schema
-- Run this file to create all necessary tables and sample data

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS cs_study_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cs_study_hub;

-- Drop tables if they exist (in correct order due to foreign keys)
DROP TABLE IF EXISTS user_favorites;
DROP TABLE IF EXISTS resource_ratings;
DROP TABLE IF EXISTS resources;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS categories;

-- Categories table
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(7) DEFAULT '#9ECAD6',
    resource_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_slug (slug),
    INDEX idx_active (is_active)
) ENGINE=InnoDB;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    avatar VARCHAR(255),
    bio TEXT,
    role ENUM('user', 'admin', 'moderator') DEFAULT 'user',
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_active (is_active)
) ENGINE=InnoDB;

-- Resources table
CREATE TABLE resources (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    content LONGTEXT,
    url VARCHAR(500),
    resource_type ENUM('tutorial', 'documentation', 'video', 'book', 'course', 'tool', 'practice', 'article') DEFAULT 'tutorial',
    difficulty ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'beginner',
    category_id INT,
    author_id INT,
    tags VARCHAR(500),
    rating DECIMAL(3,2) DEFAULT 0.00,
    rating_count INT DEFAULT 0,
    views INT DEFAULT 0,
    likes INT DEFAULT 0,
    downloads INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    meta_title VARCHAR(255),
    meta_description TEXT,
    featured_image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_slug (slug),
    INDEX idx_category (category_id),
    INDEX idx_author (author_id),
    INDEX idx_type (resource_type),
    INDEX idx_difficulty (difficulty),
    INDEX idx_featured (is_featured),
    INDEX idx_active (is_active),
    INDEX idx_rating (rating),
    INDEX idx_views (views),
    INDEX idx_created (created_at),
    FULLTEXT INDEX idx_search (title, description, content, tags)
) ENGINE=InnoDB;

-- Resource ratings table
CREATE TABLE resource_ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resource_id INT NOT NULL,
    user_id INT NOT NULL,
    rating TINYINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_resource (user_id, resource_id),
    INDEX idx_resource (resource_id),
    INDEX idx_user (user_id),
    INDEX idx_rating (rating)
) ENGINE=InnoDB;

-- User favorites table
CREATE TABLE user_favorites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    resource_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_favorite (user_id, resource_id),
    INDEX idx_user (user_id),
    INDEX idx_resource (resource_id)
) ENGINE=InnoDB;

-- Insert sample categories
INSERT INTO categories (name, slug, description, icon, color) VALUES
('Data Structures & Algorithms', 'data-structures-algorithms', 'Master the fundamentals with comprehensive guides and practice problems', '📊', '#9ECAD6'),
('Web Development', 'web-development', 'Full-stack tutorials, frameworks, and modern development practices', '🌐', '#748DAE'),
('Machine Learning', 'machine-learning', 'AI fundamentals, ML algorithms, and hands-on projects', '🤖', '#F5CBCB'),
('Cybersecurity', 'cybersecurity', 'Security principles, ethical hacking, and protection strategies', '🔒', '#FFEAEA'),
('Database Systems', 'database-systems', 'SQL, NoSQL, database design, and optimization techniques', '💾', '#9ECAD6'),
('Mobile Development', 'mobile-development', 'iOS, Android, and cross-platform app development resources', '📱', '#748DAE'),
('Software Engineering', 'software-engineering', 'Best practices, design patterns, and software architecture', '⚙️', '#F5CBCB'),
('Computer Networks', 'computer-networks', 'Networking protocols, architecture, and communication systems', '🌐', '#FFEAEA');

-- Insert sample admin user (password: admin123)
INSERT INTO users (username, email, password_hash, first_name, last_name, role, is_active, email_verified) VALUES
('admin', 'admin@csstudyhub.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', 'admin', TRUE, TRUE);

-- Insert sample resources
INSERT INTO resources (title, slug, description, content, url, resource_type, difficulty, category_id, author_id, tags, rating, rating_count, views, likes, is_featured, meta_title, meta_description) VALUES

-- Data Structures & Algorithms
('Introduction to Big O Notation', 'introduction-big-o-notation', 'Learn the fundamentals of algorithm complexity analysis and Big O notation with practical examples.', 'Comprehensive guide covering time and space complexity, best and worst case scenarios, and common algorithmic patterns.', 'https://example.com/big-o-guide', 'tutorial', 'beginner', 1, 1, 'algorithms,complexity,big-o,analysis,performance', 4.5, 89, 1250, 156, TRUE, 'Big O Notation Tutorial - Algorithm Complexity Guide', 'Master Big O notation and algorithm complexity analysis with this comprehensive beginner-friendly tutorial.'),

('Binary Trees Implementation Guide', 'binary-trees-implementation', 'Complete guide to implementing and manipulating binary trees in various programming languages.', 'Step-by-step implementation of binary trees, traversal methods, and common operations with code examples in multiple languages.', 'https://example.com/binary-trees', 'tutorial', 'intermediate', 1, 1, 'data-structures,trees,binary-tree,implementation,traversal', 4.7, 76, 980, 98, FALSE, 'Binary Trees Implementation - Complete Programming Guide', 'Learn to implement binary trees with traversal methods and operations in this detailed programming guide.'),

('Dynamic Programming Mastery', 'dynamic-programming-mastery', 'Master dynamic programming with step-by-step solutions to classic problems.', 'Comprehensive course covering memoization, tabulation, and solving complex DP problems with detailed explanations.', 'https://example.com/dp-course', 'course', 'advanced', 1, 1, 'dynamic-programming,algorithms,optimization,memoization', 4.8, 124, 1800, 245, TRUE, 'Dynamic Programming Course - Master Complex Algorithms', 'Complete dynamic programming course with memoization, tabulation, and problem-solving strategies.'),

-- Web Development
('Modern JavaScript ES6+ Features', 'modern-javascript-es6-features', 'Explore the latest JavaScript features including arrow functions, destructuring, async/await, and modules.', 'Comprehensive coverage of ES6+ features with practical examples and best practices for modern web development.', 'https://example.com/js-es6', 'tutorial', 'intermediate', 2, 1, 'javascript,es6,modern-js,web-development,frontend', 4.8, 156, 2100, 312, TRUE, 'Modern JavaScript ES6+ Features Tutorial', 'Learn modern JavaScript ES6+ features with practical examples and best practices for web development.'),

('React Hooks Complete Guide', 'react-hooks-complete-guide', 'Master React Hooks with this comprehensive guide covering useState, useEffect, and custom hooks.', 'In-depth tutorial on React Hooks with real-world examples, best practices, and advanced patterns.', 'https://example.com/react-hooks', 'tutorial', 'intermediate', 2, 1, 'react,hooks,frontend,web-development,javascript', 4.6, 142, 1800, 267, FALSE, 'React Hooks Complete Guide - Modern React Development', 'Master React Hooks with useState, useEffect, custom hooks, and advanced patterns in this comprehensive guide.'),

('Full-Stack Web Development Bootcamp', 'fullstack-web-development-bootcamp', 'Complete bootcamp covering frontend and backend development with modern technologies.', 'Comprehensive course covering HTML, CSS, JavaScript, React, Node.js, databases, and deployment strategies.', 'https://example.com/fullstack-bootcamp', 'course', 'beginner', 2, 1, 'fullstack,web-development,react,nodejs,html,css,javascript', 4.9, 298, 5600, 456, TRUE, 'Full-Stack Web Development Bootcamp - Complete Course', 'Learn full-stack web development from scratch with HTML, CSS, JavaScript, React, Node.js, and more.'),

-- Machine Learning
('Python for Machine Learning Basics', 'python-machine-learning-basics', 'Get started with machine learning using Python, NumPy, and Pandas.', 'Beginner-friendly introduction to ML concepts and Python libraries with hands-on examples and projects.', 'https://example.com/python-ml', 'course', 'beginner', 3, 1, 'python,machine-learning,numpy,pandas,basics,data-science', 4.4, 98, 1500, 189, FALSE, 'Python for Machine Learning - Beginner Course', 'Start your ML journey with Python, NumPy, and Pandas in this beginner-friendly course.'),

('Deep Learning with TensorFlow', 'deep-learning-tensorflow', 'Comprehensive guide to deep learning using TensorFlow and Keras frameworks.', 'Advanced course covering neural networks, CNNs, RNNs, and practical deep learning applications.', 'https://example.com/tensorflow-course', 'course', 'advanced', 3, 1, 'deep-learning,tensorflow,keras,neural-networks,ai', 4.7, 187, 2300, 334, TRUE, 'Deep Learning with TensorFlow - Advanced AI Course', 'Master deep learning with TensorFlow and Keras, covering neural networks, CNNs, and RNNs.'),

-- Cybersecurity
('Web Application Security Fundamentals', 'web-application-security-fundamentals', 'Learn about common web vulnerabilities and how to secure your applications.', 'Comprehensive guide to web security including OWASP Top 10, secure coding practices, and mitigation strategies.', 'https://example.com/web-security', 'tutorial', 'intermediate', 4, 1, 'security,web-security,owasp,vulnerabilities,secure-coding', 4.7, 89, 1200, 145, TRUE, 'Web Application Security Guide - OWASP Best Practices', 'Learn web application security fundamentals, OWASP Top 10, and secure coding practices.'),

('Ethical Hacking Essentials', 'ethical-hacking-essentials', 'Introduction to ethical hacking methodologies and penetration testing.', 'Complete guide to ethical hacking techniques, tools, and methodologies for security professionals.', 'https://example.com/ethical-hacking', 'course', 'intermediate', 4, 1, 'ethical-hacking,penetration-testing,security,cybersecurity', 4.6, 156, 1850, 234, FALSE, 'Ethical Hacking Essentials - Penetration Testing Course', 'Learn ethical hacking and penetration testing methodologies in this comprehensive security course.');

-- Update category resource counts
UPDATE categories SET resource_count = (
    SELECT COUNT(*) FROM resources WHERE category_id = categories.id AND is_active = TRUE
);

-- Create views for common queries
CREATE VIEW featured_resources AS
SELECT r.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon
FROM resources r
LEFT JOIN categories c ON r.category_id = c.id
WHERE r.is_featured = TRUE AND r.is_active = TRUE
ORDER BY r.views DESC;

CREATE VIEW popular_resources AS
SELECT r.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon
FROM resources r
LEFT JOIN categories c ON r.category_id = c.id
WHERE r.is_active = TRUE
ORDER BY r.views DESC
LIMIT 20;

-- Create stored procedure to update resource ratings
DELIMITER //
CREATE PROCEDURE UpdateResourceRating(IN resource_id INT)
BEGIN
    UPDATE resources 
    SET rating = (
        SELECT COALESCE(AVG(rating), 0) 
        FROM resource_ratings 
        WHERE resource_ratings.resource_id = resources.id
    ),
    rating_count = (
        SELECT COUNT(*) 
        FROM resource_ratings 
        WHERE resource_ratings.resource_id = resources.id
    )
    WHERE id = resource_id;
END //
DELIMITER ;