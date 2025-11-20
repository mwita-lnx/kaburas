#!/usr/bin/env python3
"""
Create default admin user for BizWrapped AI
Run this script to create an admin account with default credentials
"""

import sys
from database import get_db
from utils.helpers import hash_password
from datetime import datetime

def create_admin():
    """Create default admin user"""

    # Default admin credentials
    admin_data = {
        'email': 'admin@bizwrapped.com',
        'password': 'Admin@123',
        'first_name': 'Admin',
        'last_name': 'User',
        'phone': '+254700000000',
        'business': {
            'name': 'BizWrapped Admin',
            'type': 'dairy',
            'location': 'Nairobi',
            'modules': ['dairy', 'retail', 'mama_mboga', 'salon'],  # All modules enabled
            'module_config': {
                'features_enabled': [],
                'custom_fields': {}
            }
        }
    }

    try:
        db = get_db()

        # Check if admin already exists
        existing_admin = db.users.find_one({'email': admin_data['email']})
        if existing_admin:
            print(f"❌ Admin user already exists with email: {admin_data['email']}")
            print(f"   If you forgot the password, you can delete the user and run this script again.")
            return False

        # Hash password
        hashed_password = hash_password(admin_data['password'])

        # Create admin user document
        admin_user = {
            'email': admin_data['email'],
            'password': hashed_password,
            'first_name': admin_data['first_name'],
            'last_name': admin_data['last_name'],
            'phone': admin_data['phone'],
            'business': admin_data['business'],
            'subscription': {
                'plan': 'premium',  # Give admin premium access
                'start_date': datetime.utcnow(),
                'features': ['all']
            },
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        # Insert admin user
        result = db.users.insert_one(admin_user)

        if result.inserted_id:
            print("✅ Admin user created successfully!")
            print("")
            print("📝 Default Admin Credentials:")
            print(f"   Email:    {admin_data['email']}")
            print(f"   Password: {admin_data['password']}")
            print("")
            print("🔐 IMPORTANT: Change the password after first login!")
            print("")
            print("✨ All 4 modules have been enabled for this admin account:")
            print("   - Dairy Farming")
            print("   - Retail Shop")
            print("   - Mama Mboga")
            print("   - Salon/Barbershop")
            print("")
            return True
        else:
            print("❌ Failed to create admin user")
            return False

    except Exception as e:
        print(f"❌ Error creating admin user: {str(e)}")
        return False

if __name__ == '__main__':
    print("")
    print("🚀 BizWrapped AI - Admin User Setup")
    print("=" * 50)
    print("")

    success = create_admin()

    if success:
        sys.exit(0)
    else:
        sys.exit(1)
