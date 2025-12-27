-- Fox Fuel Database Performance Indexes
-- Week 9 Implementation
-- Run: psql -d fox_fuel -f add-indexes.sql

-- =============================================
-- VEHICLES TABLE INDEXES
-- =============================================

-- Health score queries (dashboard, alerts)
CREATE INDEX IF NOT EXISTS idx_vehicles_health_score ON vehicles(health_score);

-- Type filtering (tractors, trailers)
CREATE INDEX IF NOT EXISTS idx_vehicles_type ON vehicles(type);

-- Active vehicle filtering
CREATE INDEX IF NOT EXISTS idx_vehicles_is_active ON vehicles(is_active);

-- Number lookups (most common query)
CREATE INDEX IF NOT EXISTS idx_vehicles_number ON vehicles(number);

-- Composite: active vehicles by health (dashboard query)
CREATE INDEX IF NOT EXISTS idx_vehicles_active_health ON vehicles(is_active, health_score DESC);

-- Composite: type + health for filtering
CREATE INDEX IF NOT EXISTS idx_vehicles_type_health ON vehicles(type, health_score);

-- =============================================
-- SCANS TABLE INDEXES
-- =============================================

-- Vehicle lookup (most common join)
CREATE INDEX IF NOT EXISTS idx_scans_vehicle_id ON scans(vehicle_id);

-- Date range queries
CREATE INDEX IF NOT EXISTS idx_scans_scan_date ON scans(scan_date DESC);

-- Recent scans (created_at descending)
CREATE INDEX IF NOT EXISTS idx_scans_created_at ON scans(created_at DESC);

-- Composite: vehicle + date for history queries
CREATE INDEX IF NOT EXISTS idx_scans_vehicle_date ON scans(vehicle_id, scan_date DESC);

-- =============================================
-- DIAGNOSTICS TABLE INDEXES
-- =============================================

-- Scan lookup (foreign key)
CREATE INDEX IF NOT EXISTS idx_diagnostics_scan_id ON diagnostics(scan_id);

-- Severity filtering (critical alerts)
CREATE INDEX IF NOT EXISTS idx_diagnostics_severity ON diagnostics(severity);

-- Recent diagnostics
CREATE INDEX IF NOT EXISTS idx_diagnostics_created_at ON diagnostics(created_at DESC);

-- Composite: severity + date for alert queries
CREATE INDEX IF NOT EXISTS idx_diagnostics_severity_date ON diagnostics(severity, created_at DESC);

-- =============================================
-- REPAIRS TABLE INDEXES
-- =============================================

-- Vehicle lookup
CREATE INDEX IF NOT EXISTS idx_repairs_vehicle_id ON repairs(vehicle_id);

-- Status filtering (pending, in_progress, completed)
CREATE INDEX IF NOT EXISTS idx_repairs_status ON repairs(status);

-- Completion date for reporting
CREATE INDEX IF NOT EXISTS idx_repairs_completed_date ON repairs(completed_date DESC);

-- Composite: vehicle + status for vehicle detail page
CREATE INDEX IF NOT EXISTS idx_repairs_vehicle_status ON repairs(vehicle_id, status);

-- =============================================
-- NOTIFICATIONS TABLE INDEXES
-- =============================================

-- User lookup
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);

-- Read status filtering
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

-- Recent notifications
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

-- Composite: user + read status for badge counts
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read);

-- Vehicle lookup for vehicle-related notifications
CREATE INDEX IF NOT EXISTS idx_notifications_vehicle_id ON notifications(vehicle_id);

-- =============================================
-- GEOTAB SYNCS TABLE INDEXES
-- =============================================

-- Vehicle lookup
CREATE INDEX IF NOT EXISTS idx_geotab_syncs_vehicle_id ON geotab_syncs(vehicle_id);

-- Sync date (most recent)
CREATE INDEX IF NOT EXISTS idx_geotab_syncs_sync_date ON geotab_syncs(sync_date DESC);

-- =============================================
-- USERS TABLE INDEXES
-- =============================================

-- Email lookup (login)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Role filtering
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Active users
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);

-- =============================================
-- CAPITAL PROJECTS TABLE INDEXES
-- =============================================

-- Vehicle lookup
CREATE INDEX IF NOT EXISTS idx_capital_projects_vehicle_id ON capital_projects(vehicle_id);

-- Status filtering
CREATE INDEX IF NOT EXISTS idx_capital_projects_status ON capital_projects(status);

-- Due date for scheduling
CREATE INDEX IF NOT EXISTS idx_capital_projects_due_date ON capital_projects(due_date);

-- =============================================
-- TRACTOR TRAILER PAIRINGS TABLE INDEXES
-- =============================================

-- Tractor lookup
CREATE INDEX IF NOT EXISTS idx_pairings_tractor_id ON tractor_trailer_pairings(tractor_id);

-- Trailer lookup
CREATE INDEX IF NOT EXISTS idx_pairings_trailer_id ON tractor_trailer_pairings(trailer_id);

-- Active pairings
CREATE INDEX IF NOT EXISTS idx_pairings_is_active ON tractor_trailer_pairings(is_active);

-- =============================================
-- ANALYZE TABLES
-- =============================================

-- Update statistics for query planner
ANALYZE vehicles;
ANALYZE scans;
ANALYZE diagnostics;
ANALYZE repairs;
ANALYZE notifications;
ANALYZE geotab_syncs;
ANALYZE users;
ANALYZE capital_projects;
ANALYZE tractor_trailer_pairings;

-- =============================================
-- VERIFICATION QUERY
-- =============================================

-- List all indexes created
SELECT
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
