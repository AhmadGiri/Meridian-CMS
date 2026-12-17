-- meridian CMS: skema database MySQL
-- Cara pakai: impor lewat phpMyAdmin (tab "Import"), atau jalankan `npm run db:init`.

CREATE DATABASE IF NOT EXISTS meridian_cms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE meridian_cms;

CREATE TABLE IF NOT EXISTS members (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('admin','moderator','member') NOT NULL DEFAULT 'member',
  status        ENUM('active','inactive') NOT NULL DEFAULT 'active',
  joined_at     DATE NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_members_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS events (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title       VARCHAR(200) NOT NULL,
  description TEXT NULL,
  date        DATE NOT NULL,
  time        CHAR(5) NOT NULL,
  location    VARCHAR(200) NOT NULL,
  capacity    INT UNSIGNED NOT NULL DEFAULT 30,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_events_date (date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS event_rsvps (
  event_id   INT UNSIGNED NOT NULL,
  member_id  INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (event_id, member_id),
  CONSTRAINT fk_rsvps_event  FOREIGN KEY (event_id)  REFERENCES events(id)  ON DELETE CASCADE,
  CONSTRAINT fk_rsvps_member FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS attendance (
  event_id  INT UNSIGNED NOT NULL,
  member_id INT UNSIGNED NOT NULL,
  status    ENUM('present','absent') NOT NULL,
  PRIMARY KEY (event_id, member_id),
  CONSTRAINT fk_att_event  FOREIGN KEY (event_id)  REFERENCES events(id)  ON DELETE CASCADE,
  CONSTRAINT fk_att_member FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS announcements (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title      VARCHAR(200) NOT NULL,
  body       TEXT NOT NULL,
  category   ENUM('penting','event','info') NOT NULL DEFAULT 'info',
  pinned     TINYINT(1) NOT NULL DEFAULT 0,
  author_id  INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ann_created (created_at),
  CONSTRAINT fk_ann_author FOREIGN KEY (author_id) REFERENCES members(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS threads (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title      VARCHAR(200) NOT NULL,
  body       TEXT NOT NULL,
  category   ENUM('Umum','Tanya jawab','Showcase','Santai') NOT NULL DEFAULT 'Umum',
  author_id  INT UNSIGNED NULL,
  pinned     TINYINT(1) NOT NULL DEFAULT 0,
  locked     TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_threads_author FOREIGN KEY (author_id) REFERENCES members(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS thread_likes (
  thread_id  INT UNSIGNED NOT NULL,
  member_id  INT UNSIGNED NOT NULL,
  PRIMARY KEY (thread_id, member_id),
  CONSTRAINT fk_likes_thread FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE,
  CONSTRAINT fk_likes_member FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS thread_replies (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  thread_id  INT UNSIGNED NOT NULL,
  author_id  INT UNSIGNED NULL,
  body       TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_replies_thread (thread_id),
  CONSTRAINT fk_replies_thread FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE,
  CONSTRAINT fk_replies_author FOREIGN KEY (author_id) REFERENCES members(id) ON DELETE SET NULL
) ENGINE=InnoDB;
