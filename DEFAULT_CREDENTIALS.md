# Default Admin Credentials for BizWrapped AI

## Creating Admin User

There are **no default credentials** by default. You need to create an admin user first.

## Method 1: Using the Admin Setup Script (Recommended)

Run this command in the server directory:

```bash
cd server
source venv/bin/activate  # Activate virtual environment first
python create_admin.py
```

This will create an admin user with:

**Email:** `admin@bizwrapped.com`
**Password:** `Admin@123`
**Name:** Admin User
**Phone:** +254700000000
**All 4 modules enabled**

## Method 2: Manual Registration

1. Start the backend server:
   ```bash
   cd server
   source venv/bin/activate
   python app.py
   ```

2. Start the frontend:
   ```bash
   cd client
   npm run dev
   ```

3. Navigate to `http://localhost:3000/register`

4. Register with any credentials you prefer

## Default Admin Credentials (After Running create_admin.py)

```
Email:    admin@bizwrapped.com
Password: Admin@123
```

**🔐 IMPORTANT:** Change the password immediately after first login!

## Testing Credentials

For testing purposes, you can create test users for each module:

### Dairy Farm Test User
```
Email:    dairy@test.com
Password: Test@123
Module:   Dairy Farming
```

### Retail Shop Test User
```
Email:    retail@test.com
Password: Test@123
Module:   Retail Shop
```

### Mama Mboga Test User
```
Email:    mboga@test.com
Password: Test@123
Module:   Mama Mboga
```

### Salon Test User
```
Email:    salon@test.com
Password: Test@123
Module:   Salon/Barbershop
```

## Password Requirements

- Minimum 6 characters (recommended: 8+)
- No specific complexity requirements enforced
- For production: Use strong passwords with uppercase, lowercase, numbers, and special characters

## Deleting Admin User (If Needed)

If you need to reset the admin user:

```bash
cd server
source venv/bin/activate
python
```

Then in Python shell:
```python
from database import get_db
db = get_db()
db.users.delete_one({'email': 'admin@bizwrapped.com'})
print("Admin user deleted")
exit()
```

Then run `python create_admin.py` again.

## Security Notes

1. **Change default passwords immediately** after first login
2. The admin user has **all 4 modules enabled** by default
3. Admin has **premium subscription** access
4. For production deployment:
   - Use environment variables for admin credentials
   - Implement stronger password policies
   - Add 2FA authentication
   - Use HTTPS only
   - Rotate JWT secrets regularly

---

**Built with ❤️ for secure business management**
