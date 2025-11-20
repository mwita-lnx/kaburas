from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
from utils.helpers import serialize_doc, get_date_range
from services.ai_service import ai_service
from datetime import datetime
from bson import ObjectId

retail_bp = Blueprint('retail', __name__)

# ============================================
# INVENTORY MANAGEMENT
# ============================================

@retail_bp.route('/inventory', methods=['GET'])
@jwt_required()
def get_inventory():
    """Get all inventory items"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        products = list(db.retail_inventory.find({'user_id': ObjectId(user_id)}))

        # Identify low stock items
        low_stock = [p for p in products if p.get('current_stock', 0) <= p.get('reorder_level', 0)]

        return jsonify({
            'products': serialize_doc(products),
            'total': len(products),
            'low_stock_count': len(low_stock),
            'low_stock_items': serialize_doc(low_stock)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch inventory', 'message': str(e)}), 500

@retail_bp.route('/inventory', methods=['POST'])
@jwt_required()
def add_product():
    """Add new product to inventory"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        required = ['product_id', 'name', 'category', 'buying_price', 'selling_price']
        for field in required:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        # Check if product_id exists
        existing = db.retail_inventory.find_one({
            'user_id': ObjectId(user_id),
            'product_id': data['product_id']
        })

        if existing:
            return jsonify({'error': 'Product ID already exists'}), 400

        product = {
            'user_id': ObjectId(user_id),
            'product_id': data['product_id'],
            'name': data['name'],
            'category': data['category'],
            'buying_price': float(data['buying_price']),
            'selling_price': float(data['selling_price']),
            'current_stock': data.get('current_stock', 0),
            'reorder_level': data.get('reorder_level', 5),
            'supplier': data.get('supplier', ''),
            'unit': data.get('unit', 'pcs'),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = db.retail_inventory.insert_one(product)
        product['_id'] = result.inserted_id

        return jsonify({
            'message': 'Product added successfully',
            'product': serialize_doc(product)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to add product', 'message': str(e)}), 500

@retail_bp.route('/inventory/<product_id>', methods=['PUT'])
@jwt_required()
def update_product(product_id):
    """Update product information"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        update_fields = {}
        allowed_fields = ['name', 'category', 'buying_price', 'selling_price', 'current_stock', 'reorder_level', 'supplier', 'unit']

        for field in allowed_fields:
            if field in data:
                update_fields[field] = data[field]

        if not update_fields:
            return jsonify({'error': 'No fields to update'}), 400

        update_fields['updated_at'] = datetime.utcnow()

        result = db.retail_inventory.update_one(
            {'_id': ObjectId(product_id), 'user_id': ObjectId(user_id)},
            {'$set': update_fields}
        )

        if result.matched_count == 0:
            return jsonify({'error': 'Product not found'}), 404

        product = db.retail_inventory.find_one({'_id': ObjectId(product_id)})

        return jsonify({
            'message': 'Product updated successfully',
            'product': serialize_doc(product)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to update product', 'message': str(e)}), 500

# ============================================
# SALES MANAGEMENT
# ============================================

@retail_bp.route('/sales', methods=['GET'])
@jwt_required()
def get_sales():
    """Get sales records"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        days = int(request.args.get('days', 7))
        start_date, end_date = get_date_range(days)

        sales = list(db.retail_sales.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }).sort('date', -1))

        total_sales = sum(s.get('subtotal', 0) for s in sales)
        total_profit = sum(s.get('profit', 0) for s in sales)

        return jsonify({
            'sales': serialize_doc(sales),
            'summary': {
                'total_sales': total_sales,
                'total_profit': total_profit,
                'count': len(sales)
            }
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch sales', 'message': str(e)}), 500

@retail_bp.route('/sales', methods=['POST'])
@jwt_required()
def record_sale():
    """Record a new sale"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        if 'items' not in data or not data['items']:
            return jsonify({'error': 'Items are required'}), 400

        # Calculate totals and update inventory
        subtotal = 0
        total_profit = 0
        items_with_profit = []

        for item in data['items']:
            product = db.retail_inventory.find_one({
                '_id': ObjectId(item['product_id']),
                'user_id': ObjectId(user_id)
            })

            if not product:
                return jsonify({'error': f'Product {item["product_id"]} not found'}), 404

            quantity = int(item['quantity'])
            selling_price = float(item.get('unit_price', product['selling_price']))
            buying_price = product['buying_price']

            item_total = selling_price * quantity
            item_profit = (selling_price - buying_price) * quantity

            subtotal += item_total
            total_profit += item_profit

            items_with_profit.append({
                'product_id': ObjectId(item['product_id']),
                'product_name': product['name'],
                'quantity': quantity,
                'buying_price': buying_price,
                'selling_price': selling_price,
                'total': item_total,
                'profit': item_profit
            })

            # Update inventory
            db.retail_inventory.update_one(
                {'_id': ObjectId(item['product_id'])},
                {'$inc': {'current_stock': -quantity}}
            )

        sale = {
            'user_id': ObjectId(user_id),
            'transaction_id': data.get('transaction_id', f"TXN{int(datetime.utcnow().timestamp())}"),
            'date': datetime.utcnow(),
            'items': items_with_profit,
            'subtotal': subtotal,
            'payment_type': data.get('payment_type', 'cash'),
            'amount_paid': float(data.get('amount_paid', subtotal)),
            'balance': subtotal - float(data.get('amount_paid', subtotal)),
            'profit': total_profit,
            'profit_margin': (total_profit / subtotal * 100) if subtotal > 0 else 0,
            'created_at': datetime.utcnow()
        }

        # Handle customer credit
        if data.get('customer_id'):
            sale['customer_id'] = ObjectId(data['customer_id'])

            # Update customer balance if credit
            if sale['balance'] > 0:
                db.retail_customers.update_one(
                    {'_id': ObjectId(data['customer_id'])},
                    {
                        '$inc': {'outstanding_balance': sale['balance']},
                        '$set': {'last_purchase': datetime.utcnow()}
                    }
                )

        result = db.retail_sales.insert_one(sale)
        sale['_id'] = result.inserted_id

        return jsonify({
            'message': 'Sale recorded successfully',
            'sale': serialize_doc(sale)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to record sale', 'message': str(e)}), 500

# ============================================
# CUSTOMER & CREDIT MANAGEMENT
# ============================================

@retail_bp.route('/customers', methods=['GET'])
@jwt_required()
def get_customers():
    """Get all customers"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        customers = list(db.retail_customers.find({'user_id': ObjectId(user_id)}))

        # Calculate credit stats
        total_outstanding = sum(c.get('outstanding_balance', 0) for c in customers)
        overdue_customers = [c for c in customers if c.get('outstanding_balance', 0) > c.get('credit_limit', 0) * 0.8]

        return jsonify({
            'customers': serialize_doc(customers),
            'total': len(customers),
            'total_outstanding': total_outstanding,
            'overdue_count': len(overdue_customers)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch customers', 'message': str(e)}), 500

@retail_bp.route('/customers', methods=['POST'])
@jwt_required()
def add_customer():
    """Add new customer"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        required = ['name', 'phone']
        for field in required:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        customer = {
            'user_id': ObjectId(user_id),
            'name': data['name'],
            'phone': data['phone'],
            'credit_limit': data.get('credit_limit', 5000),
            'outstanding_balance': 0,
            'total_purchases': 0,
            'last_purchase': None,
            'status': 'active',
            'payment_history': [],
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = db.retail_customers.insert_one(customer)
        customer['_id'] = result.inserted_id

        return jsonify({
            'message': 'Customer added successfully',
            'customer': serialize_doc(customer)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to add customer', 'message': str(e)}), 500

@retail_bp.route('/customers/<customer_id>/payment', methods=['POST'])
@jwt_required()
def record_payment(customer_id):
    """Record customer payment"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        if 'amount' not in data:
            return jsonify({'error': 'Amount is required'}), 400

        amount = float(data['amount'])
        payment = {
            'date': datetime.utcnow(),
            'amount': amount,
            'method': data.get('method', 'cash')
        }

        result = db.retail_customers.update_one(
            {'_id': ObjectId(customer_id), 'user_id': ObjectId(user_id)},
            {
                '$inc': {'outstanding_balance': -amount},
                '$push': {'payment_history': payment},
                '$set': {'updated_at': datetime.utcnow()}
            }
        )

        if result.matched_count == 0:
            return jsonify({'error': 'Customer not found'}), 404

        customer = db.retail_customers.find_one({'_id': ObjectId(customer_id)})

        return jsonify({
            'message': 'Payment recorded successfully',
            'customer': serialize_doc(customer)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to record payment', 'message': str(e)}), 500

# ============================================
# ANALYTICS & DASHBOARD
# ============================================

@retail_bp.route('/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    """Get retail analytics and AI insights"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        days = int(request.args.get('days', 30))
        start_date, end_date = get_date_range(days)

        # Get sales
        sales = list(db.retail_sales.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        # Get inventory
        products = list(db.retail_inventory.find({'user_id': ObjectId(user_id)}))

        # Get customers
        customers = list(db.retail_customers.find({'user_id': ObjectId(user_id)}))

        # Calculate metrics
        total_sales = sum(s.get('subtotal', 0) for s in sales)
        total_profit = sum(s.get('profit', 0) for s in sales)
        credit_outstanding = sum(c.get('outstanding_balance', 0) for c in customers)
        inventory_value = sum(p.get('current_stock', 0) * p.get('buying_price', 0) for p in products)

        # Top selling products
        product_sales = {}
        for sale in sales:
            for item in sale.get('items', []):
                pid = str(item['product_id'])
                if pid not in product_sales:
                    product_sales[pid] = {'name': item['product_name'], 'quantity': 0, 'revenue': 0}
                product_sales[pid]['quantity'] += item['quantity']
                product_sales[pid]['revenue'] += item['total']

        top_products = sorted(product_sales.items(), key=lambda x: x[1]['revenue'], reverse=True)[:5]

        analytics = {
            'sales': {
                'total': total_sales,
                'profit': total_profit,
                'count': len(sales)
            },
            'inventory': {
                'total_products': len(products),
                'inventory_value': inventory_value,
                'low_stock': len([p for p in products if p.get('current_stock', 0) <= p.get('reorder_level', 0)])
            },
            'credit': {
                'outstanding': credit_outstanding,
                'customers_count': len(customers)
            },
            'top_products': [{'name': p[1]['name'], 'quantity': p[1]['quantity'], 'revenue': p[1]['revenue']} for p in top_products]
        }

        # Get AI insights
        ai_data = {
            'daily_sales': total_sales / days if days > 0 else 0,
            'inventory_value': inventory_value,
            'credit_outstanding': credit_outstanding,
            'top_products': [p[1]['name'] for p in top_products],
            'transactions': len(sales)
        }

        ai_insights = ai_service.get_insights('retail', ai_data)

        return jsonify({
            'analytics': analytics,
            'insights': ai_insights,
            'period_days': days
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to get analytics', 'message': str(e)}), 500

@retail_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    """Get dashboard summary"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        # Today's sales
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        today_sales = list(db.retail_sales.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': today}
        }))

        # Week stats
        start_date, end_date = get_date_range(7)
        week_sales = list(db.retail_sales.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        # Inventory
        products = list(db.retail_inventory.find({'user_id': ObjectId(user_id)}))
        low_stock = [p for p in products if p.get('current_stock', 0) <= p.get('reorder_level', 0)]

        # Credit
        customers = list(db.retail_customers.find({'user_id': ObjectId(user_id)}))
        credit_outstanding = sum(c.get('outstanding_balance', 0) for c in customers)

        # Calculate metrics
        today_revenue = sum(s.get('subtotal', 0) for s in today_sales)
        today_profit = sum(s.get('profit', 0) for s in today_sales)
        week_revenue = sum(s.get('subtotal', 0) for s in week_sales)

        return jsonify({
            'today': {
                'sales': today_revenue,
                'profit': today_profit,
                'transactions': len(today_sales)
            },
            'week': {
                'sales': week_revenue,
                'avg_daily': week_revenue / 7
            },
            'inventory': {
                'total_products': len(products),
                'low_stock_items': len(low_stock)
            },
            'credit': {
                'outstanding': credit_outstanding,
                'customers': len(customers)
            }
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to get dashboard', 'message': str(e)}), 500
