/**
 * Week 6 Migrations - Notification System
 *
 * Run with: node migrations/week6-notifications.js
 */

const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: console.log,
});

async function runMigrations() {
  try {
    console.log('Starting Week 6 Notifications migrations...\n');

    // 1. Create notifications table
    console.log('Creating notifications table...');
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
        type VARCHAR(50) NOT NULL,
        severity VARCHAR(20) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        metadata JSONB DEFAULT '{}',
        is_read BOOLEAN DEFAULT FALSE,
        read_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);
    console.log('✓ notifications table created\n');

    // 2. Create notification_preferences table
    console.log('Creating notification_preferences table...');
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS notification_preferences (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        push_enabled BOOLEAN DEFAULT TRUE,
        email_enabled BOOLEAN DEFAULT TRUE,
        critical_faults BOOLEAN DEFAULT TRUE,
        offline_alerts BOOLEAN DEFAULT TRUE,
        maintenance_reminders BOOLEAN DEFAULT TRUE,
        project_updates BOOLEAN DEFAULT TRUE,
        quiet_hours_start TIME,
        quiet_hours_end TIME,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);
    console.log('✓ notification_preferences table created\n');

    // 3. Create push_subscriptions table
    console.log('Creating push_subscriptions table...');
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS push_subscriptions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        device_type VARCHAR(20),
        device_name VARCHAR(100),
        subscription_endpoint TEXT UNIQUE,
        auth_key TEXT,
        p256dh_key TEXT,
        expo_push_token TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        last_used_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);
    console.log('✓ push_subscriptions table created\n');

    // 4. Create email_queue table
    console.log('Creating email_queue table...');
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS email_queue (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        recipient_email VARCHAR(255) NOT NULL,
        recipient_name VARCHAR(100),
        subject VARCHAR(255) NOT NULL,
        body TEXT NOT NULL,
        html_body TEXT,
        status VARCHAR(20) DEFAULT 'pending',
        priority INTEGER DEFAULT 5,
        attempts INTEGER DEFAULT 0,
        max_attempts INTEGER DEFAULT 3,
        error_message TEXT,
        sent_at TIMESTAMP WITH TIME ZONE,
        scheduled_for TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);
    console.log('✓ email_queue table created\n');

    // 5. Create indexes for better query performance
    console.log('Creating indexes...');
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_notifications_vehicle_id ON notifications(vehicle_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
      CREATE INDEX IF NOT EXISTS idx_notifications_severity ON notifications(severity);
      CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
      CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id ON push_subscriptions(user_id);
      CREATE INDEX IF NOT EXISTS idx_push_subscriptions_active ON push_subscriptions(is_active);
      CREATE INDEX IF NOT EXISTS idx_email_queue_status ON email_queue(status);
      CREATE INDEX IF NOT EXISTS idx_email_queue_scheduled ON email_queue(scheduled_for);
    `);
    console.log('✓ Indexes created\n');

    // 6. Insert default notification preferences for demo user
    console.log('Inserting default notification preferences...');
    await sequelize.query(`
      INSERT INTO notification_preferences (user_id, push_enabled, email_enabled, critical_faults, offline_alerts, maintenance_reminders, project_updates)
      VALUES ('00000000-0000-0000-0000-000000000001', true, true, true, true, true, true)
      ON CONFLICT DO NOTHING;
    `);
    console.log('✓ Default preferences created\n');

    console.log('='.repeat(50));
    console.log('Week 6 Notifications migrations completed successfully!');
    console.log('='.repeat(50));

    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
