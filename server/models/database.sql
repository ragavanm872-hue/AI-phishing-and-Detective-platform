-- CREATE DATABASE IF NOT EXISTS phishing_detector;
-- USE phishing_detector;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Threat Reports table
CREATE TABLE IF NOT EXISTS threat_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  type ENUM('URL', 'message') NOT NULL,
  input_content TEXT NOT NULL,
  overall_score DECIMAL(5,2) NOT NULL,
  classification ENUM('Safe', 'Suspicious', 'Phishing', 'Malicious') NOT NULL,
  explanation TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Individual Agent Logs
CREATE TABLE IF NOT EXISTS agent_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  agent_name VARCHAR(100) NOT NULL,
  score DECIMAL(5,2) NOT NULL,
  status VARCHAR(50) NOT NULL,
  details TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES threat_reports(id) ON DELETE CASCADE
);

-- User Feedback for retraining / adaptive weights
CREATE TABLE IF NOT EXISTS feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  user_id INT NULL,
  user_feedback ENUM('Safe', 'Suspicious', 'Phishing', 'Malicious') NOT NULL,
  comments TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES threat_reports(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Linked Platforms breaches
CREATE TABLE IF NOT EXISTS linked_platforms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  platform_name VARCHAR(100) NOT NULL,
  email_username VARCHAR(255) NOT NULL,
  status ENUM('Safe', 'Breached') DEFAULT 'Safe',
  breach_count INT DEFAULT 0,
  breach_details TEXT NULL,
  last_scanned TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_platform (user_id, platform_name, email_username)
);
