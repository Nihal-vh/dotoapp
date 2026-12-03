-- DOTO: Next Action & Continuity OS
-- MySQL Schema (Compatible with MySQL 5.7+, MySQL 8.0+, MariaDB 10.3+)

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `reminders`;
DROP TABLE IF EXISTS `todos`;
DROP TABLE IF EXISTS `reading_items`;
DROP TABLE IF EXISTS `learning_resources`;
DROP TABLE IF EXISTS `learning_topics`;
DROP TABLE IF EXISTS `learning_items`;
DROP TABLE IF EXISTS `project_sessions`;
DROP TABLE IF EXISTS `tasks`;
DROP TABLE IF EXISTS `milestones`;
DROP TABLE IF EXISTS `projects`;
DROP TABLE IF EXISTS `users`;

-- 1. Table structure for table `users`
CREATE TABLE `users` (
  `id` VARCHAR(36) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `avatar_url` VARCHAR(500) DEFAULT NULL,
  `preferences` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Table structure for table `projects`
CREATE TABLE `projects` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'in_progress',
  `priority` VARCHAR(50) NOT NULL DEFAULT 'medium',
  `category` VARCHAR(100) DEFAULT NULL,
  `project_type` VARCHAR(50) NOT NULL DEFAULT 'software',
  `project_scope` VARCHAR(30) NOT NULL DEFAULT 'personal',
  `client_name` VARCHAR(191) DEFAULT NULL,
  `resume_next_action` TEXT DEFAULT NULL,
  `continuity_notes` TEXT DEFAULT NULL,
  `last_worked_on` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_projects_user_status` (`user_id`, `status`),
  KEY `idx_projects_last_worked` (`user_id`, `last_worked_on`),
  CONSTRAINT `fk_projects_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Table structure for table `milestones`
CREATE TABLE `milestones` (
  `id` VARCHAR(36) NOT NULL,
  `project_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `target_date` DATE DEFAULT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'pending',
  `order_index` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_milestones_project` (`project_id`),
  CONSTRAINT `fk_milestones_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Table structure for table `tasks`
CREATE TABLE `tasks` (
  `id` VARCHAR(36) NOT NULL,
  `milestone_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `completed` TINYINT(1) NOT NULL DEFAULT 0,
  `completed_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tasks_milestone` (`milestone_id`),
  CONSTRAINT `fk_tasks_milestone` FOREIGN KEY (`milestone_id`) REFERENCES `milestones` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Table structure for table `project_sessions`
CREATE TABLE `project_sessions` (
  `id` VARCHAR(36) NOT NULL,
  `project_id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `summary` TEXT NOT NULL,
  `next_action` TEXT DEFAULT NULL,
  `next_session_notes` TEXT DEFAULT NULL,
  `duration_minutes` INT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sessions_project` (`project_id`),
  KEY `idx_sessions_user` (`user_id`),
  CONSTRAINT `fk_sessions_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Table structure for table `learning_items`
CREATE TABLE `learning_items` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `category` VARCHAR(100) DEFAULT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'in_progress',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_learning_user` (`user_id`, `status`),
  CONSTRAINT `fk_learning_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Table structure for table `learning_topics`
CREATE TABLE `learning_topics` (
  `id` VARCHAR(36) NOT NULL,
  `learning_id` VARCHAR(36) NOT NULL,
  `phase` VARCHAR(100) DEFAULT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `key_concepts` TEXT DEFAULT NULL,
  `estimated_time` VARCHAR(40) DEFAULT NULL,
  `is_milestone` TINYINT(1) NOT NULL DEFAULT 0,
  `completed` TINYINT(1) NOT NULL DEFAULT 0,
  `completed_at` DATETIME DEFAULT NULL,
  `order_index` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_topics_learning` (`learning_id`),
  CONSTRAINT `fk_topics_learning` FOREIGN KEY (`learning_id`) REFERENCES `learning_items` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Table structure for table `learning_resources`
CREATE TABLE `learning_resources` (
  `id` VARCHAR(36) NOT NULL,
  `topic_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `type` VARCHAR(50) NOT NULL DEFAULT 'video',
  `url` VARCHAR(500) DEFAULT NULL,
  `completed` TINYINT(1) NOT NULL DEFAULT 0,
  `last_timestamp_seconds` INT NOT NULL DEFAULT 0,
  `order_index` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_resources_topic` (`topic_id`),
  CONSTRAINT `fk_resources_topic` FOREIGN KEY (`topic_id`) REFERENCES `learning_topics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Table structure for table `reading_items`
CREATE TABLE `reading_items` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `author` VARCHAR(191) DEFAULT NULL,
  `cover_url` VARCHAR(500) DEFAULT NULL,
  `format` VARCHAR(50) NOT NULL DEFAULT 'book',
  `status` VARCHAR(50) NOT NULL DEFAULT 'reading',
  `total_pages` INT DEFAULT NULL,
  `current_page` INT NOT NULL DEFAULT 0,
  `next_reading_goal` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_readings_user` (`user_id`, `status`),
  CONSTRAINT `fk_readings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Table structure for table `todos`
CREATE TABLE `todos` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `project_id` VARCHAR(36) DEFAULT NULL,
  `title` VARCHAR(255) NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `target_date` DATE NOT NULL,
  `priority` VARCHAR(50) NOT NULL DEFAULT 'medium',
  `completed` TINYINT(1) NOT NULL DEFAULT 0,
  `completed_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_todos_user_date` (`user_id`, `target_date`, `completed`),
  CONSTRAINT `fk_todos_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_todos_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Table structure for table `reminders`
CREATE TABLE `reminders` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `todo_id` VARCHAR(36) DEFAULT NULL,
  `type` VARCHAR(50) NOT NULL DEFAULT 'task',
  `title` VARCHAR(255) NOT NULL,
  `remind_at` DATETIME NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `action_url` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reminders_user` (`user_id`, `remind_at`, `is_read`),
  CONSTRAINT `fk_reminders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reminders_todo` FOREIGN KEY (`todo_id`) REFERENCES `todos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Table structure for table `project_parts` (Hardware / Physical Builds)
CREATE TABLE `project_parts` (
  `id` VARCHAR(36) NOT NULL,
  `project_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `status` VARCHAR(30) NOT NULL DEFAULT 'needed',
  `price` VARCHAR(50) DEFAULT NULL,
  `url` VARCHAR(500) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_parts_project` (`project_id`),
  CONSTRAINT `fk_parts_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Table structure for table `goals` (Short-shot & Long-shot Goals)
CREATE TABLE `goals` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `project_id` VARCHAR(36) DEFAULT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `horizon` VARCHAR(20) NOT NULL DEFAULT 'short',
  `category` VARCHAR(50) NOT NULL DEFAULT 'general',
  `status` VARCHAR(30) NOT NULL DEFAULT 'active',
  `start_value` DOUBLE DEFAULT NULL,
  `current_value` DOUBLE DEFAULT NULL,
  `target_value` DOUBLE DEFAULT NULL,
  `unit` VARCHAR(30) DEFAULT NULL,
  `target_date` DATE DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_goals_user` (`user_id`, `horizon`, `status`),
  CONSTRAINT `fk_goals_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_goals_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Table structure for table `goal_items` (Goal Steps & Parts)
CREATE TABLE `goal_items` (
  `id` VARCHAR(36) NOT NULL,
  `goal_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `item_type` VARCHAR(30) NOT NULL DEFAULT 'step',
  `quantity` INT NOT NULL DEFAULT 1,
  `completed` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_goal_items_goal` (`goal_id`),
  CONSTRAINT `fk_goal_items_goal` FOREIGN KEY (`goal_id`) REFERENCES `goals` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Table structure for table `ideas` (Ideas Scratchpad)
CREATE TABLE `ideas` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `content` TEXT DEFAULT NULL,
  `category` VARCHAR(50) NOT NULL DEFAULT 'general',
  `stage` VARCHAR(30) NOT NULL DEFAULT 'spark',
  `is_pinned` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ideas_user` (`user_id`, `is_pinned`, `updated_at`),
  CONSTRAINT `fk_ideas_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Table structure for table `oauth_clients` (MCP / Gemini OAuth 2.1 Clients)
CREATE TABLE `oauth_clients` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) DEFAULT NULL,
  `client_id` VARCHAR(128) NOT NULL,
  `client_secret_hash` VARCHAR(255) DEFAULT NULL,
  `client_name` VARCHAR(191) NOT NULL DEFAULT 'Gemini MCP Client',
  `redirect_uris` TEXT NOT NULL,
  `is_dynamic` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_oauth_client_id` (`client_id`),
  CONSTRAINT `fk_oauth_clients_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Table structure for table `oauth_codes` (Single-use OAuth 2.1 PKCE Authorization Codes)
CREATE TABLE `oauth_codes` (
  `id` VARCHAR(36) NOT NULL,
  `code_hash` VARCHAR(128) NOT NULL,
  `client_id` VARCHAR(128) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `redirect_uri` TEXT NOT NULL,
  `scope` VARCHAR(255) NOT NULL DEFAULT 'doto:read doto:write',
  `code_challenge` VARCHAR(255) DEFAULT NULL,
  `code_challenge_method` VARCHAR(20) DEFAULT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_oauth_code_hash` (`code_hash`),
  CONSTRAINT `fk_oauth_codes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. Table structure for table `habits` (Daily Routines / Non-Negotiables)
CREATE TABLE `habits` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `target_time` VARCHAR(40) DEFAULT NULL,
  `category` VARCHAR(50) NOT NULL DEFAULT 'routine',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_habits_user` (`user_id`, `is_active`),
  CONSTRAINT `fk_habits_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 19. Table structure for table `habit_logs` (Daily Check-ins & Miss Reasons)
CREATE TABLE `habit_logs` (
  `id` VARCHAR(36) NOT NULL,
  `habit_id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `log_date` DATE NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'done',
  `miss_reason` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_habit_log_date` (`habit_id`, `log_date`),
  KEY `idx_habit_logs_user_date` (`user_id`, `log_date`),
  CONSTRAINT `fk_habit_logs_habit` FOREIGN KEY (`habit_id`) REFERENCES `habits` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_habit_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 20. Table structure for table `sleep_logs` (Night Bedtime Tracking)
CREATE TABLE `sleep_logs` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `sleep_date` DATE NOT NULL,
  `bedtime` VARCHAR(10) NOT NULL,
  `wake_time` VARCHAR(10) DEFAULT NULL,
  `note` TEXT DEFAULT NULL,
  `logged_at` DATETIME NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_sleep_user_date` (`user_id`, `sleep_date`),
  KEY `idx_sleep_user_date` (`user_id`, `sleep_date`),
  CONSTRAINT `fk_sleep_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 21. Table structure for table `push_subscriptions` (Multi-device Web Push for Mobile & Laptop)
CREATE TABLE `push_subscriptions` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `endpoint` TEXT NOT NULL,
  `endpoint_hash` VARCHAR(64) NOT NULL,
  `p256dh` TEXT NOT NULL,
  `auth_token` TEXT NOT NULL,
  `device_label` VARCHAR(120) DEFAULT NULL,
  `device_type` VARCHAR(20) NOT NULL DEFAULT 'desktop',
  `user_agent` VARCHAR(255) DEFAULT NULL,
  `last_sent_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_push_endpoint_hash` (`endpoint_hash`),
  KEY `idx_push_user` (`user_id`),
  CONSTRAINT `fk_push_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
