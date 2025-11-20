from pymongo import MongoClient
from flask import g

db_client = None
db = None

def init_db(app):
    """Initialize database connection"""
    global db_client, db
    db_client = MongoClient(app.config['MONGO_URI'])
    db = db_client.get_database()

    # Create indexes for better performance
    _create_indexes()

def get_db():
    """Get database instance"""
    if db is None:
        raise Exception("Database not initialized. Call init_db first.")
    return db

def _create_indexes():
    """Create database indexes"""
    # Users collection indexes
    db.users.create_index('email', unique=True)
    db.users.create_index('phone')

    # Dairy collection indexes
    db.dairy_production.create_index([('user_id', 1), ('date', -1)])
    db.dairy_cows.create_index([('user_id', 1), ('cow_id', 1)], unique=True)

    # Retail collection indexes
    db.retail_sales.create_index([('user_id', 1), ('date', -1)])
    db.retail_customers.create_index([('user_id', 1), ('phone', 1)])
    db.retail_inventory.create_index([('user_id', 1), ('product_id', 1)], unique=True)

    # Mama Mboga collection indexes
    db.mama_mboga_daily.create_index([('user_id', 1), ('date', -1)])

    # Salon collection indexes
    db.salon_transactions.create_index([('user_id', 1), ('date', -1)])
    db.salon_staff.create_index([('user_id', 1), ('staff_id', 1)], unique=True)
    db.salon_services.create_index([('user_id', 1), ('service_id', 1)], unique=True)

    # Analytics and reports
    db.analytics.create_index([('user_id', 1), ('created_at', -1)])
    db.wrapped_reports.create_index([('user_id', 1), ('year', 1)])
