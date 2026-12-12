-- ============================================================
-- PHASE 1: ROLLBACK SCRIPT - Remove Chatbot AI Tables
-- ============================================================
-- This script removes all tables added in Phase 1
-- Run this to rollback the database changes
-- ============================================================

-- Drop indexes first (SQL Server does this automatically with DROP TABLE, but being explicit)

-- Drop foreign key constraints (SQL Server does this automatically with DROP TABLE)

-- Drop tables in reverse order of creation (child tables first)
DROP TABLE IF EXISTS [DocumentVerifications];
DROP TABLE IF EXISTS [DocumentPages];
DROP TABLE IF EXISTS [DocumentChunks];
DROP TABLE IF EXISTS [Documents];
DROP TABLE IF EXISTS [TokenUsages];
DROP TABLE IF EXISTS [ChatHistories];
DROP TABLE IF EXISTS [ChatbotAnalytics];
DROP TABLE IF EXISTS [CacheVersions];

-- ============================================================
-- Verification query (run after rollback to verify)
-- ============================================================
-- SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
-- WHERE TABLE_NAME IN (
--     'Documents', 'DocumentPages', 'DocumentChunks', 'DocumentVerifications',
--     'ChatHistories', 'TokenUsages', 'ChatbotAnalytics', 'CacheVersions'
-- );
-- ============================================================
