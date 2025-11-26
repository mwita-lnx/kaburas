#!/usr/bin/env python3
"""
Add sample Mama Mboga data directly to MongoDB
Run this from the server directory
"""

import sys
from datetime import datetime, timedelta
import random
from bson import ObjectId

# Add current directory to path
sys.path.insert(0, '.')

from pymongo import MongoClient
from config import Config

# User ID from the JWT token
USER_ID = "6926db1ddc7f014f00cd76f0"

# Sample vegetables common in Kenyan markets
vegetables = [
    {"name": "Sukuma Wiki", "category": "leafy greens"},
    {"name": "Spinach", "category": "leafy greens"},
    {"name": "Tomatoes", "category": "vegetables"},
    {"name": "Onions", "category": "vegetables"},
    {"name": "Cabbage", "category": "vegetables"},
    {"name": "Carrots", "category": "vegetables"},
    {"name": "Capsicum", "category": "vegetables"},
    {"name": "Dhania", "category": "herbs"},
    {"name": "Potatoes", "category": "vegetables"},
    {"name": "Green Beans", "category": "vegetables"},
]

def add_purchases(db, count=20):
    """Add sample purchases"""
    print(f"\n📦 Adding {count} sample purchases...")
    purchases = []

    for i in range(count):
        days_ago = random.randint(1, 350)
        purchase_date = datetime.now() - timedelta(days=days_ago)

        num_items = random.randint(3, 6)
        items = []
        total_cost = 0

        for _ in range(num_items):
            veg = random.choice(vegetables)
            quantity = round(random.uniform(5, 50), 1)
            unit_price = round(random.uniform(20, 100), 2)
            item_total = quantity * unit_price
            total_cost += item_total

            items.append({
                'name': veg['name'],
                'category': veg['category'],
                'quantity': quantity,
                'unit': 'kg',
                'unit_price': unit_price,
                'total_cost': round(item_total, 2),
                'supplier': 'Wakulima Market',
                'quality': random.choice(['excellent', 'good', 'fair'])
            })

        purchase = {
            'user_id': ObjectId(USER_ID),
            'date': purchase_date,
            'items': items,
            'total_cost': round(total_cost, 2),
            'market': 'Wakulima Market',
            'notes': f'Stock purchase {i+1}',
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        purchases.append(purchase)

    result = db.mama_mboga_purchases.insert_many(purchases)
    print(f"✅ Added {len(result.inserted_ids)} purchases")
    return len(result.inserted_ids)

def add_sales(db, count=30):
    """Add sample sales"""
    print(f"\n💰 Adding {count} sample sales...")
    sales = []

    for i in range(count):
        days_ago = random.randint(1, 350)
        sale_date = datetime.now() - timedelta(days=days_ago)

        num_items = random.randint(2, 5)
        items = []
        total_revenue = 0
        total_cost = 0

        for _ in range(num_items):
            veg = random.choice(vegetables)
            quantity_sold = round(random.uniform(3, 30), 1)
            buying_price = round(random.uniform(30, 80), 2)
            selling_price = buying_price + round(random.uniform(20, 60), 2)

            item_revenue = quantity_sold * selling_price
            item_cost = quantity_sold * buying_price
            item_profit = item_revenue - item_cost

            total_revenue += item_revenue
            total_cost += item_cost

            items.append({
                'name': veg['name'],
                'quantity_sold': quantity_sold,
                'unit': 'kg',
                'buying_price': buying_price,
                'selling_price': selling_price,
                'revenue': round(item_revenue, 2),
                'cost': round(item_cost, 2),
                'profit': round(item_profit, 2)
            })

        total_profit = total_revenue - total_cost
        profit_margin = (total_profit / total_revenue * 100) if total_revenue > 0 else 0

        sale = {
            'user_id': ObjectId(USER_ID),
            'date': sale_date,
            'items': items,
            'total_revenue': round(total_revenue, 2),
            'total_cost': round(total_cost, 2),
            'profit': round(total_profit, 2),
            'profit_margin': round(profit_margin, 2),
            'customer_count': random.randint(5, 25),
            'notes': f'Day {i+1} sales',
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        sales.append(sale)

    result = db.mama_mboga_sales.insert_many(sales)
    print(f"✅ Added {len(result.inserted_ids)} sales")
    return len(result.inserted_ids)

def add_wastage(db, count=10):
    """Add sample wastage records"""
    print(f"\n🗑️  Adding {count} sample wastage records...")
    wastage_records = []

    for i in range(count):
        days_ago = random.randint(1, 350)
        wastage_date = datetime.now() - timedelta(days=days_ago)

        veg = random.choice(vegetables)
        quantity = round(random.uniform(0.5, 5), 1)
        estimated_loss = round(quantity * random.uniform(40, 90), 2)

        wastage = {
            'user_id': ObjectId(USER_ID),
            'date': wastage_date,
            'item_name': veg['name'],
            'quantity': quantity,
            'unit': 'kg',
            'estimated_loss': estimated_loss,
            'total_loss': estimated_loss,
            'reason': random.choice(['spoilage', 'damage', 'overripe', 'pest damage']),
            'notes': 'End of day wastage',
            'created_at': datetime.utcnow()
        }

        wastage_records.append(wastage)

    result = db.mama_mboga_wastage.insert_many(wastage_records)
    print(f"✅ Added {len(result.inserted_ids)} wastage records")
    return len(result.inserted_ids)

def main():
    print("=" * 70)
    print("  Adding Sample Mama Mboga Data to MongoDB")
    print("=" * 70)

    try:
        # Connect to MongoDB directly
        client = MongoClient(Config.MONGO_URI)
        db = client.get_database()
        print(f"\n✅ Connected to MongoDB: {Config.MONGO_URI}")
        print(f"👤 User ID: {USER_ID}")

        # Add sample data
        purchases_count = add_purchases(db, 20)
        sales_count = add_sales(db, 30)
        wastage_count = add_wastage(db, 10)

        print("\n" + "=" * 70)
        print("  Summary")
        print("=" * 70)
        print(f"✅ Total Purchases: {purchases_count}")
        print(f"✅ Total Sales: {sales_count}")
        print(f"✅ Total Wastage: {wastage_count}")

        print("\n🎉 Sample data added successfully!")
        print("You can now:")
        print("1. View data in the Mama Mboga dashboard")
        print("2. Generate a Wrapped report with real metrics")
        print("3. Get AI insights from the analytics endpoint")

    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()
