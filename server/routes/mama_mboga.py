from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
from utils.helpers import serialize_doc, get_date_range
from services.ai_service import ai_service
from datetime import datetime
from bson import ObjectId

mama_mboga_bp = Blueprint('mama_mboga', __name__)

# ============================================
# PURCHASE MANAGEMENT
# ============================================

@mama_mboga_bp.route('/purchases', methods=['GET'])
@jwt_required()
def get_purchases():
    """Get purchase records"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        days = int(request.args.get('days', 7))
        start_date, end_date = get_date_range(days)

        purchases = list(db.mama_mboga_purchases.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }).sort('date', -1))

        total_spent = sum(p.get('total_cost', 0) for p in purchases)

        return jsonify({
            'purchases': serialize_doc(purchases),
            'summary': {
                'total_spent': total_spent,
                'count': len(purchases)
            }
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch purchases', 'message': str(e)}), 500

@mama_mboga_bp.route('/purchases', methods=['POST'])
@jwt_required()
def record_purchase():
    """Record daily vegetable purchases"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        if 'items' not in data or not data['items']:
            return jsonify({'error': 'Items are required'}), 400

        # Calculate total cost
        total_cost = 0
        items_list = []

        for item in data['items']:
            if 'name' not in item or 'quantity' not in item or 'unit_price' not in item:
                return jsonify({'error': 'Each item needs name, quantity, and unit_price'}), 400

            quantity = float(item['quantity'])
            unit_price = float(item['unit_price'])
            item_total = quantity * unit_price

            total_cost += item_total

            items_list.append({
                'name': item['name'],
                'category': item.get('category', 'vegetables'),
                'quantity': quantity,
                'unit': item.get('unit', 'kg'),
                'unit_price': unit_price,
                'total_cost': item_total,
                'supplier': item.get('supplier', ''),
                'quality': item.get('quality', 'good')
            })

        purchase = {
            'user_id': ObjectId(user_id),
            'date': datetime.utcnow() if not data.get('date') else datetime.fromisoformat(data['date'].replace('Z', '+00:00')),
            'items': items_list,
            'total_cost': total_cost,
            'market': data.get('market', ''),
            'notes': data.get('notes', ''),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = db.mama_mboga_purchases.insert_one(purchase)
        purchase['_id'] = result.inserted_id

        return jsonify({
            'message': 'Purchase recorded successfully',
            'purchase': serialize_doc(purchase)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to record purchase', 'message': str(e)}), 500

@mama_mboga_bp.route('/purchases/<purchase_id>', methods=['PUT'])
@jwt_required()
def update_purchase(purchase_id):
    """Update purchase record"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        update_fields = {}
        allowed_fields = ['items', 'market', 'notes']

        for field in allowed_fields:
            if field in data:
                update_fields[field] = data[field]

        # Recalculate total if items changed
        if 'items' in data:
            total_cost = sum(
                float(item.get('quantity', 0)) * float(item.get('unit_price', 0))
                for item in data['items']
            )
            update_fields['total_cost'] = total_cost

        update_fields['updated_at'] = datetime.utcnow()

        result = db.mama_mboga_purchases.update_one(
            {'_id': ObjectId(purchase_id), 'user_id': ObjectId(user_id)},
            {'$set': update_fields}
        )

        if result.matched_count == 0:
            return jsonify({'error': 'Purchase not found'}), 404

        purchase = db.mama_mboga_purchases.find_one({'_id': ObjectId(purchase_id)})

        return jsonify({
            'message': 'Purchase updated successfully',
            'purchase': serialize_doc(purchase)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to update purchase', 'message': str(e)}), 500

# ============================================
# SALES MANAGEMENT
# ============================================

@mama_mboga_bp.route('/sales', methods=['GET'])
@jwt_required()
def get_sales():
    """Get sales records"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        days = int(request.args.get('days', 7))
        start_date, end_date = get_date_range(days)

        sales = list(db.mama_mboga_sales.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }).sort('date', -1))

        total_revenue = sum(s.get('total_revenue', 0) for s in sales)
        total_profit = sum(s.get('profit', 0) for s in sales)

        return jsonify({
            'sales': serialize_doc(sales),
            'summary': {
                'total_revenue': total_revenue,
                'total_profit': total_profit,
                'count': len(sales)
            }
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch sales', 'message': str(e)}), 500

@mama_mboga_bp.route('/sales', methods=['POST'])
@jwt_required()
def record_sale():
    """Record daily vegetable sales"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        if 'items' not in data or not data['items']:
            return jsonify({'error': 'Items are required'}), 400

        # Calculate totals
        total_revenue = 0
        total_cost = 0
        items_list = []

        for item in data['items']:
            if 'name' not in item or 'quantity_sold' not in item or 'selling_price' not in item:
                return jsonify({'error': 'Each item needs name, quantity_sold, and selling_price'}), 400

            quantity_sold = float(item['quantity_sold'])
            selling_price = float(item['selling_price'])
            buying_price = float(item.get('buying_price', 0))

            item_revenue = quantity_sold * selling_price
            item_cost = quantity_sold * buying_price
            item_profit = item_revenue - item_cost

            total_revenue += item_revenue
            total_cost += item_cost

            items_list.append({
                'name': item['name'],
                'quantity_sold': quantity_sold,
                'unit': item.get('unit', 'kg'),
                'buying_price': buying_price,
                'selling_price': selling_price,
                'revenue': item_revenue,
                'cost': item_cost,
                'profit': item_profit
            })

        total_profit = total_revenue - total_cost

        sale = {
            'user_id': ObjectId(user_id),
            'date': datetime.utcnow() if not data.get('date') else datetime.fromisoformat(data['date'].replace('Z', '+00:00')),
            'items': items_list,
            'total_revenue': total_revenue,
            'total_cost': total_cost,
            'profit': total_profit,
            'profit_margin': (total_profit / total_revenue * 100) if total_revenue > 0 else 0,
            'customer_count': data.get('customer_count', 0),
            'notes': data.get('notes', ''),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = db.mama_mboga_sales.insert_one(sale)
        sale['_id'] = result.inserted_id

        return jsonify({
            'message': 'Sale recorded successfully',
            'sale': serialize_doc(sale)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to record sale', 'message': str(e)}), 500

# ============================================
# WASTAGE TRACKING
# ============================================

@mama_mboga_bp.route('/wastage', methods=['GET'])
@jwt_required()
def get_wastage():
    """Get wastage records"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        days = int(request.args.get('days', 7))
        start_date, end_date = get_date_range(days)

        wastage = list(db.mama_mboga_wastage.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }).sort('date', -1))

        total_loss = sum(w.get('total_loss', 0) for w in wastage)
        total_quantity = sum(w.get('quantity', 0) for w in wastage)

        return jsonify({
            'wastage': serialize_doc(wastage),
            'summary': {
                'total_loss': total_loss,
                'total_quantity': total_quantity,
                'count': len(wastage)
            }
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch wastage', 'message': str(e)}), 500

@mama_mboga_bp.route('/wastage', methods=['POST'])
@jwt_required()
def record_wastage():
    """Record vegetable wastage"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        required = ['item_name', 'quantity', 'estimated_loss']
        for field in required:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        wastage = {
            'user_id': ObjectId(user_id),
            'date': datetime.utcnow() if not data.get('date') else datetime.fromisoformat(data['date'].replace('Z', '+00:00')),
            'item_name': data['item_name'],
            'quantity': float(data['quantity']),
            'unit': data.get('unit', 'kg'),
            'estimated_loss': float(data['estimated_loss']),
            'reason': data.get('reason', 'spoilage'),
            'notes': data.get('notes', ''),
            'created_at': datetime.utcnow()
        }

        # Alias for convenience
        wastage['total_loss'] = wastage['estimated_loss']

        result = db.mama_mboga_wastage.insert_one(wastage)
        wastage['_id'] = result.inserted_id

        return jsonify({
            'message': 'Wastage recorded successfully',
            'wastage': serialize_doc(wastage)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to record wastage', 'message': str(e)}), 500

# ============================================
# INVENTORY TRACKING
# ============================================

@mama_mboga_bp.route('/inventory', methods=['GET'])
@jwt_required()
def get_inventory():
    """Get current inventory status"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        # Get today's purchases
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        today_purchases = list(db.mama_mboga_purchases.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': today}
        }))

        # Get today's sales
        today_sales = list(db.mama_mboga_sales.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': today}
        }))

        # Get today's wastage
        today_wastage = list(db.mama_mboga_wastage.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': today}
        }))

        # Calculate inventory by item
        inventory = {}

        # Add purchases
        for purchase in today_purchases:
            for item in purchase.get('items', []):
                name = item['name']
                if name not in inventory:
                    inventory[name] = {
                        'name': name,
                        'unit': item.get('unit', 'kg'),
                        'purchased': 0,
                        'sold': 0,
                        'wasted': 0,
                        'remaining': 0,
                        'avg_buying_price': 0
                    }
                inventory[name]['purchased'] += item['quantity']
                inventory[name]['avg_buying_price'] = item['unit_price']

        # Subtract sales
        for sale in today_sales:
            for item in sale.get('items', []):
                name = item['name']
                if name in inventory:
                    inventory[name]['sold'] += item['quantity_sold']

        # Subtract wastage
        for waste in today_wastage:
            name = waste['item_name']
            if name in inventory:
                inventory[name]['wasted'] += waste['quantity']

        # Calculate remaining
        for item in inventory.values():
            item['remaining'] = item['purchased'] - item['sold'] - item['wasted']

        return jsonify({
            'inventory': list(inventory.values()),
            'date': today.isoformat()
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch inventory', 'message': str(e)}), 500

# ============================================
# ANALYTICS & DASHBOARD
# ============================================

@mama_mboga_bp.route('/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    """Get mama mboga analytics and AI insights"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        days = int(request.args.get('days', 30))
        start_date, end_date = get_date_range(days)

        # Get all records
        purchases = list(db.mama_mboga_purchases.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        sales = list(db.mama_mboga_sales.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        wastage = list(db.mama_mboga_wastage.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        # Calculate metrics
        total_spent = sum(p.get('total_cost', 0) for p in purchases)
        total_revenue = sum(s.get('total_revenue', 0) for s in sales)
        total_profit = sum(s.get('profit', 0) for s in sales)
        total_wastage_loss = sum(w.get('total_loss', 0) for w in wastage)

        # Calculate wastage percentage
        wastage_percentage = (total_wastage_loss / total_spent * 100) if total_spent > 0 else 0

        # Top selling items
        item_sales = {}
        for sale in sales:
            for item in sale.get('items', []):
                name = item['name']
                if name not in item_sales:
                    item_sales[name] = {'name': name, 'quantity': 0, 'revenue': 0}
                item_sales[name]['quantity'] += item['quantity_sold']
                item_sales[name]['revenue'] += item['revenue']

        top_items = sorted(item_sales.values(), key=lambda x: x['revenue'], reverse=True)[:5]

        analytics = {
            'financial': {
                'total_spent': total_spent,
                'total_revenue': total_revenue,
                'total_profit': total_profit,
                'profit_margin': (total_profit / total_revenue * 100) if total_revenue > 0 else 0
            },
            'wastage': {
                'total_loss': total_wastage_loss,
                'percentage': wastage_percentage,
                'count': len(wastage)
            },
            'operations': {
                'purchase_days': len(purchases),
                'sales_days': len(sales),
                'avg_daily_revenue': total_revenue / days if days > 0 else 0
            },
            'top_items': top_items
        }

        # Get AI insights
        ai_data = {
            'daily_revenue': total_revenue / days if days > 0 else 0,
            'profit_margin': (total_profit / total_revenue * 100) if total_revenue > 0 else 0,
            'wastage_percentage': wastage_percentage,
            'top_items': [item['name'] for item in top_items],
            'total_spent': total_spent
        }

        ai_insights = ai_service.get_insights('mama_mboga', ai_data)

        return jsonify({
            'analytics': analytics,
            'insights': ai_insights,
            'period_days': days
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to get analytics', 'message': str(e)}), 500

@mama_mboga_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    """Get dashboard summary"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        # Today's data
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        today_purchases = list(db.mama_mboga_purchases.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': today}
        }))

        today_sales = list(db.mama_mboga_sales.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': today}
        }))

        today_wastage = list(db.mama_mboga_wastage.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': today}
        }))

        # Week data
        start_date, end_date = get_date_range(7)
        week_purchases = list(db.mama_mboga_purchases.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        week_sales = list(db.mama_mboga_sales.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        week_wastage = list(db.mama_mboga_wastage.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        # Calculate today's metrics
        today_spent = sum(p.get('total_cost', 0) for p in today_purchases)
        today_revenue = sum(s.get('total_revenue', 0) for s in today_sales)
        today_profit = sum(s.get('profit', 0) for s in today_sales)
        today_wastage_loss = sum(w.get('total_loss', 0) for w in today_wastage)

        # Calculate week metrics
        week_spent = sum(p.get('total_cost', 0) for p in week_purchases)
        week_revenue = sum(s.get('total_revenue', 0) for s in week_sales)
        week_profit = sum(s.get('profit', 0) for s in week_sales)
        week_wastage_loss = sum(w.get('total_loss', 0) for w in week_wastage)

        return jsonify({
            'today': {
                'spent': today_spent,
                'revenue': today_revenue,
                'profit': today_profit,
                'wastage': today_wastage_loss
            },
            'week': {
                'spent': week_spent,
                'revenue': week_revenue,
                'profit': week_profit,
                'wastage': week_wastage_loss,
                'avg_daily_revenue': week_revenue / 7
            },
            'wastage_percentage': (week_wastage_loss / week_spent * 100) if week_spent > 0 else 0
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to get dashboard', 'message': str(e)}), 500
