#!/usr/bin/env python3
"""
Test script for Mama Mboga APIs
This will add sample data and test wrapped report generation
"""

import requests
import json
from datetime import datetime, timedelta
import random

# Configuration
BASE_URL = "http://localhost:5000/api"
TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTc2NDE1NTE4NCwianRpIjoiNjNjYzI1MjEtNGEyMy00MjlmLTgwOGQtNWQzZWMwYzJiMzA3IiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IjY5MjZkYjFkZGM3ZjAxNGYwMGNkNzZmMCIsIm5iZiI6MTc2NDE1NTE4NCwiY3NyZiI6ImJiNzUwNzcwLTIxZDgtNGViZi04MjI0LThjNzI0YzcyNjUyNCIsImV4cCI6MTc2NDI0MTU4NH0.5PsWc32klQZ30ns-JMRQ2331yxOFs3tblFMhSVRFOm"

headers = {
    "Authorization": f"Bearer {TOKEN}",
    "Content-Type": "application/json"
}

def print_section(title):
    print("\n" + "=" * 70)
    print(f"  {title}")
    print("=" * 70)

def print_result(name, response):
    print(f"\n{name}:")
    print(f"Status: {response.status_code}")
    if response.status_code in [200, 201]:
        print(f"✅ Success!")
        print(json.dumps(response.json(), indent=2)[:500])
    else:
        print(f"❌ Error!")
        print(response.text[:500])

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
]

# ============================================
# 1. TEST PURCHASES
# ============================================
print_section("1. ADDING SAMPLE PURCHASES")

purchases_added = []
for i in range(10):  # Add 10 days of purchases
    days_ago = random.randint(1, 350)  # Spread across the year
    purchase_date = (datetime.now() - timedelta(days=days_ago)).isoformat()

    # Select random vegetables for this purchase
    num_items = random.randint(3, 6)
    items = []

    for _ in range(num_items):
        veg = random.choice(vegetables)
        items.append({
            "name": veg["name"],
            "category": veg["category"],
            "quantity": round(random.uniform(5, 50), 1),  # kg
            "unit": "kg",
            "unit_price": round(random.uniform(20, 100), 2),
            "supplier": "Wakulima Market"
        })

    purchase_data = {
        "date": purchase_date,
        "items": items,
        "market": "Wakulima Market",
        "notes": f"Stock for day {i+1}"
    }

    response = requests.post(
        f"{BASE_URL}/mama-mboga/purchases",
        headers=headers,
        json=purchase_data
    )

    if response.status_code == 201:
        purchases_added.append(response.json())
        print(f"✅ Purchase {i+1} added: {len(items)} items, Date: {purchase_date[:10]}")
    else:
        print(f"❌ Failed to add purchase {i+1}: {response.text[:100]}")

print(f"\n✅ Total purchases added: {len(purchases_added)}")

# ============================================
# 2. TEST SALES
# ============================================
print_section("2. ADDING SAMPLE SALES")

sales_added = []
for i in range(15):  # Add 15 days of sales
    days_ago = random.randint(1, 350)
    sale_date = (datetime.now() - timedelta(days=days_ago)).isoformat()

    # Select random vegetables for this sale
    num_items = random.randint(2, 5)
    items = []

    for _ in range(num_items):
        veg = random.choice(vegetables)
        buying_price = round(random.uniform(30, 80), 2)
        selling_price = buying_price + round(random.uniform(20, 50), 2)  # Add markup

        items.append({
            "name": veg["name"],
            "quantity_sold": round(random.uniform(3, 30), 1),
            "unit": "kg",
            "buying_price": buying_price,
            "selling_price": selling_price
        })

    sale_data = {
        "date": sale_date,
        "items": items,
        "customer_count": random.randint(5, 25),
        "notes": f"Day {i+1} sales"
    }

    response = requests.post(
        f"{BASE_URL}/mama-mboga/sales",
        headers=headers,
        json=sale_data
    )

    if response.status_code == 201:
        sales_added.append(response.json())
        print(f"✅ Sale {i+1} added: {len(items)} items, Date: {sale_date[:10]}")
    else:
        print(f"❌ Failed to add sale {i+1}: {response.text[:100]}")

print(f"\n✅ Total sales added: {len(sales_added)}")

# ============================================
# 3. TEST WASTAGE
# ============================================
print_section("3. ADDING SAMPLE WASTAGE")

wastage_added = []
for i in range(5):  # Add 5 wastage records
    days_ago = random.randint(1, 350)
    wastage_date = (datetime.now() - timedelta(days=days_ago)).isoformat()

    veg = random.choice(vegetables)
    quantity = round(random.uniform(0.5, 5), 1)
    loss = round(quantity * random.uniform(40, 80), 2)

    wastage_data = {
        "date": wastage_date,
        "item_name": veg["name"],
        "quantity": quantity,
        "unit": "kg",
        "estimated_loss": loss,
        "reason": random.choice(["spoilage", "damage", "overripe"]),
        "notes": "End of day wastage"
    }

    response = requests.post(
        f"{BASE_URL}/mama-mboga/wastage",
        headers=headers,
        json=wastage_data
    )

    if response.status_code == 201:
        wastage_added.append(response.json())
        print(f"✅ Wastage {i+1} added: {veg['name']}, Date: {wastage_date[:10]}")
    else:
        print(f"❌ Failed to add wastage {i+1}: {response.text[:100]}")

print(f"\n✅ Total wastage records added: {len(wastage_added)}")

# ============================================
# 4. TEST ANALYTICS
# ============================================
print_section("4. TESTING ANALYTICS ENDPOINT")

response = requests.get(
    f"{BASE_URL}/mama-mboga/analytics?days=365",
    headers=headers
)
print_result("Analytics (365 days)", response)

# ============================================
# 5. TEST DASHBOARD
# ============================================
print_section("5. TESTING DASHBOARD ENDPOINT")

response = requests.get(
    f"{BASE_URL}/mama-mboga/dashboard",
    headers=headers
)
print_result("Dashboard", response)

# ============================================
# 6. GENERATE WRAPPED REPORT
# ============================================
print_section("6. GENERATING WRAPPED REPORT FOR 2025")

wrapped_data = {
    "year": 2025
}

response = requests.post(
    f"{BASE_URL}/wrapped/generate",
    headers=headers,
    json=wrapped_data
)
print_result("Wrapped Report", response)

if response.status_code == 201:
    print("\n🎉 WRAPPED REPORT GENERATED SUCCESSFULLY!")
    report = response.json().get('report', {}).get('report', {})

    if 'highlights' in report:
        print("\n📊 HIGHLIGHTS:")
        for key, value in report['highlights'].items():
            print(f"   {key}: {value}")

    if 'milestones' in report:
        print("\n🏆 MILESTONES:")
        for key, value in report['milestones'].items():
            print(f"   {key}: {value}")

    if 'ai_summary' in report:
        print("\n🤖 AI SUMMARY:")
        print(f"   {report['ai_summary'][:300]}...")

# ============================================
# 7. GET ALL WRAPPED REPORTS
# ============================================
print_section("7. GETTING ALL WRAPPED REPORTS")

response = requests.get(
    f"{BASE_URL}/wrapped/reports",
    headers=headers
)
print_result("All Wrapped Reports", response)

print("\n" + "=" * 70)
print("  TEST COMPLETED!")
print("=" * 70)
print(f"\n✅ Purchases added: {len(purchases_added)}")
print(f"✅ Sales added: {len(sales_added)}")
print(f"✅ Wastage records added: {len(wastage_added)}")
print("\n🎉 You can now view the wrapped report with real data!")
