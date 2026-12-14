-- LinkScope PostgreSQL Schema
-- ===========================
-- Database: linkscope
-- Author: LinkScope SaaS Platform
-- Created: 2026
-- ===========================

-- ============================================================
-- Extensions
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- Row Level Security Policies (RLS)
-- ============================================================

-- ============================================================
-- Tables
-- ============================================================

-- ============================================================
-- profiles
-- ============================================================
-- Stores user profile information linked to Supabase Auth.
-- Users can customize their display name and avatar.
-- ============================================================
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name VARCHAR(120),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('now', now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('now', now())
);

-- Index for profile lookups by user ID (primary key already indexes id)
CREATE INDEX idx_profiles_user_id ON profiles (id);

-- ============================================================
-- collections
-- ============================================================
-- Organizes links into named collections per user/workspace.
-- Each collection belongs to a single user and can contain many links.
-- ============================================================
CREATE TABLE collections (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  name VARCHAR(80) NOT NULL,
  description TEXT,
  color VARCHAR(7) DEFAULT '#6366f1' CHECK (color ~ '^#[0-9a-fA-F]{6}$'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('now', now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('now', now())
);

-- Index for user's collections
CREATE INDEX idx_collections_user_id ON collections (user_id);
CREATE INDEX idx_collections_user_name ON collections (user_id, name);

-- ============================================================
-- links
-- ============================================================
-- Short links with metadata, health status, and collection assignment.
-- Each link belongs to a collection (or none) and a single user.
-- SSRF-safe metadata extraction is performed on original_url.
-- ============================================================
CREATE TABLE links (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  collection_id UUID REFERENCES collections ON DELETE SET NULL,
  slug VARCHAR(32) NOT NULL,
  original_url TEXT NOT NULL,
  title TEXT,
  description TEXT,
  preview_image TEXT,
  tags TEXT[] DEFAULT '{}',
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  http_status INTEGER,
  is_healthy BOOLEAN DEFAULT TRUE,
  last_checked_at TIMESTAMP WITH TIME ZONE,
  click_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('now', now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('now', now())
);

-- Index for slug lookups (unique constraint per user)
CREATE UNIQUE INDEX idx_links_user_slug ON links (user_id, slug);
-- Index for collection lookups
CREATE INDEX idx_links_collection_id ON links (collection_id);
-- Index for user's active links
CREATE INDEX idx_links_user_active ON links (user_id, is_active);
-- Index for health status queries
CREATE INDEX idx_links_http_status ON links (http_status);
CREATE INDEX idx_links_last_checked ON links (last_checked_at);

-- ============================================================
-- link_clicks
-- ============================================================
-- Clickthrough logging for every redirect.
-- Stores referrer, user-agent, and device type for analytics.
-- Linked to links table via link_id.
-- ============================================================
CREATE TABLE link_clicks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  link_id UUID REFERENCES links ON DELETE CASCADE NOT NULL,
  referrer TEXT,
  user_agent TEXT,
  device_type VARCHAR(20),
  clicked_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('now', now()),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('now', now())
);

-- Index for click analytics per link
CREATE INDEX idx_link_clicks_link_id ON link_clicks (link_id);
CREATE INDEX idx_link_clicks_clicked_at ON link_clicks (clicked_at DESC);
CREATE INDEX idx_link_clicks_device ON link_clicks (device_type);

-- ============================================================
-- reports
-- ============================================================
-- User-submitted reports about problematic links.
-- Each report is linked to a specific link and has a status.
-- ============================================================
CREATE TABLE reports (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  link_id UUID REFERENCES links ON DELETE CASCADE NOT NULL,
  reported_by UUID REFERENCES auth.users ON DELETE SET NULL,
  reason TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'dismissed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('now', now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('now', now())
);

-- Index for reports per link
CREATE INDEX idx_reports_link_id ON reports (link_id);
CREATE INDEX idx_reports_status ON reports (status);
CREATE INDEX idx_reports_created ON reports (created_at DESC);

-- ============================================================
-- Triggers
-- ============================================================

-- Update timestamps on collections before update
CREATE OR REPLACE FUNCTION trigger_collections_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('now', now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER collections_updated_at_trigger
BEFORE UPDATE ON collections
FOR EACH ROW
EXECUTE FUNCTION trigger_collections_updated_at();

-- Update timestamps on links before update
CREATE OR REPLACE FUNCTION trigger_links_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('now', now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER links_updated_at_trigger
BEFORE UPDATE ON links
FOR EACH ROW
EXECUTE FUNCTION trigger_links_updated_at();

-- Update timestamps on reports before update
CREATE OR REPLACE FUNCTION trigger_reports_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('now', now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER reports_updated_at_trigger
BEFORE UPDATE ON reports
FOR EACH ROW
EXECUTE FUNCTION trigger_reports_updated_at();

-- ============================================================
-- RLS Policies
-- ============================================================

-- Enable RLS on all tables (already done above, but ensuring)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE links ENABLE ROW LEVEL SECURITY;
ALTER TABLE link_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- profiles RLS: Users can read their own profile; service role can do everything
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- collections RLS: Users can CRUD their own collections
CREATE POLICY "Users can read own collections" ON collections
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own collections" ON collections
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own collections" ON collections
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own collections" ON collections
  FOR DELETE USING (auth.uid() = user_id);

-- links RLS: Users can CRUD their own links
CREATE POLICY "Users can read own links" ON links
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own links" ON links
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own links" ON links
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own links" ON links
  FOR DELETE USING (auth.uid() = user_id);

-- link_clicks RLS: Users can read clicks on their own links; service role full access
CREATE POLICY "Users can read own link clicks" ON link_clicks
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM links WHERE links.id = link_clicks.link_id AND links.user_id = auth.uid())
  );

-- reports RLS: Users can CRUD reports on their own links
CREATE POLICY "Users can read own reports" ON reports
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM links WHERE links.id = reports.link_id AND links.user_id = auth.uid())
  );

CREATE POLICY "Users can create own reports" ON reports
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM links WHERE links.id = link_id AND links.user_id = auth.uid())
    AND auth.uid() = reported_by
  );

CREATE POLICY "Users can update own reports" ON reports
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM links WHERE links.id = reports.link_id AND links.user_id = auth.uid())
  );

CREATE POLICY "Users can delete own reports" ON reports
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM links WHERE links.id = reports.link_id AND links.user_id = auth.uid())
  );

-- ============================================================
-- Views
-- ============================================================

-- View: Link summaries for dashboard
CREATE OR REPLACE VIEW link_summaries AS
SELECT
  l.id,
  l.slug,
  l.original_url,
  l.title,
  l.description,
  l.preview_image,
  l.click_count,
  l.is_healthy,
  l.http_status,
  l.created_at,
  c.name AS collection_name,
  c.color AS collection_color
FROM links l
LEFT JOIN collections c ON l.collection_id = c.id
WHERE l.user_id = auth.uid();

GRANT SELECT ON link_summaries TO authenticated;

-- View: Collection summaries with link counts
CREATE OR REPLACE VIEW collection_summaries AS
SELECT
  c.id,
  c.name,
  c.color,
  c.description,
  COUNT(l.id) AS link_count,
  COALESCE(SUM(l.click_count), 0) AS total_clicks,
  MAX(l.last_checked_at) AS last_checked_at
FROM collections c
LEFT JOIN links l ON l.collection_id = c.id AND l.is_active = TRUE
GROUP BY c.id, c.name, c.color, c.description;

GRANT SELECT ON collection_summaries TO authenticated;