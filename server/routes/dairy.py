from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
from utils.helpers import serialize_doc, get_date_range
from services.ai_service import ai_service
from datetime import datetime
from bson import ObjectId

dairy_bp = Blueprint('dairy', __name__)

# ============================================
# COW MANAGEMENT
# ============================================

@dairy_bp.route('/cows', methods=['GET'])
@jwt_required()
def get_cows():
    """Get all cows for the user"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        cows = list(db.dairy_cows.find({'user_id': ObjectId(user_id)}))

        return jsonify({
            'cows': serialize_doc(cows),
            'total': len(cows)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch cows', 'message': str(e)}), 500

@dairy_bp.route('/cows', methods=['POST'])
@jwt_required()
def add_cow():
    """Add a new cow"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        # Validate required fields
        required = ['cow_id', 'name', 'breed']
        for field in required:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        # Check if cow_id already exists for this user
        existing = db.dairy_cows.find_one({
            'user_id': ObjectId(user_id),
            'cow_id': data['cow_id']
        })

        if existing:
            return jsonify({'error': 'Cow ID already exists'}), 400

        cow = {
            'user_id': ObjectId(user_id),
            'cow_id': data['cow_id'],
            'name': data['name'],
            'breed': data['breed'],
            'date_of_birth': data.get('date_of_birth'),
            'purchase_date': data.get('purchase_date'),
            'purchase_price': data.get('purchase_price', 0),
            'health_status': data.get('health_status', 'healthy'),
            'notes': data.get('notes', ''),
            'is_active': True,
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = db.dairy_cows.insert_one(cow)
        cow['_id'] = result.inserted_id

        return jsonify({
            'message': 'Cow added successfully',
            'cow': serialize_doc(cow)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to add cow', 'message': str(e)}), 500

@dairy_bp.route('/cows/<cow_id>', methods=['PUT'])
@jwt_required()
def update_cow(cow_id):
    """Update cow information"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        update_fields = {}
        allowed_fields = ['name', 'breed', 'health_status', 'notes', 'is_active']

        for field in allowed_fields:
            if field in data:
                update_fields[field] = data[field]

        if not update_fields:
            return jsonify({'error': 'No fields to update'}), 400

        update_fields['updated_at'] = datetime.utcnow()

        result = db.dairy_cows.update_one(
            {'_id': ObjectId(cow_id), 'user_id': ObjectId(user_id)},
            {'$set': update_fields}
        )

        if result.matched_count == 0:
            return jsonify({'error': 'Cow not found'}), 404

        cow = db.dairy_cows.find_one({'_id': ObjectId(cow_id)})

        return jsonify({
            'message': 'Cow updated successfully',
            'cow': serialize_doc(cow)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to update cow', 'message': str(e)}), 500

# ============================================
# PRODUCTION TRACKING
# ============================================

@dairy_bp.route('/production', methods=['GET'])
@jwt_required()
def get_production():
    """Get production records"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        # Query parameters
        days = int(request.args.get('days', 7))
        start_date, end_date = get_date_range(days)

        records = list(db.dairy_production.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }).sort('date', -1))

        # Calculate totals
        total_production = sum(r.get('total_liters', 0) for r in records)
        total_rejected = sum(r.get('rejected', 0) for r in records)

        return jsonify({
            'records': serialize_doc(records),
            'summary': {
                'total_production': total_production,
                'total_rejected': total_rejected,
                'days': len(records),
                'avg_daily_production': total_production / len(records) if records else 0
            }
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch production', 'message': str(e)}), 500

@dairy_bp.route('/production', methods=['POST'])
@jwt_required()
def record_production():
    """Record daily milk production"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        # Validate required fields
        required = ['date', 'morning_collection', 'evening_collection']
        for field in required:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        # Parse date
        production_date = datetime.fromisoformat(data['date'].replace('Z', '+00:00'))

        # Calculate totals
        morning = float(data['morning_collection'])
        evening = float(data['evening_collection'])
        rejected = float(data.get('rejected', 0))
        total_liters = morning + evening

        production = {
            'user_id': ObjectId(user_id),
            'date': production_date,
            'morning_collection': morning,
            'evening_collection': evening,
            'total_liters': total_liters,
            'quality_grade': data.get('quality_grade', 'A'),
            'rejected': rejected,
            'cows': data.get('cows', []),
            'expenses': data.get('expenses', {}),
            'sales': data.get('sales', []),
            'notes': data.get('notes', ''),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        # Calculate profit if sales data is provided
        if production.get('sales'):
            total_revenue = sum(s.get('amount', 0) for s in production['sales'])
            total_expenses = sum(production['expenses'].values()) if production['expenses'] else 0
            production['profit_margin'] = ((total_revenue - total_expenses) / total_revenue * 100) if total_revenue > 0 else 0

        result = db.dairy_production.insert_one(production)
        production['_id'] = result.inserted_id

        return jsonify({
            'message': 'Production recorded successfully',
            'production': serialize_doc(production)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to record production', 'message': str(e)}), 500

@dairy_bp.route('/production/<production_id>', methods=['PUT'])
@jwt_required()
def update_production(production_id):
    """Update production record"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        update_fields = {}
        allowed_fields = ['morning_collection', 'evening_collection', 'quality_grade', 'rejected', 'cows', 'expenses', 'sales', 'notes']

        for field in allowed_fields:
            if field in data:
                update_fields[field] = data[field]

        # Recalculate totals if collections changed
        if 'morning_collection' in data or 'evening_collection' in data:
            record = db.dairy_production.find_one({'_id': ObjectId(production_id)})
            morning = float(data.get('morning_collection', record.get('morning_collection', 0)))
            evening = float(data.get('evening_collection', record.get('evening_collection', 0)))
            update_fields['total_liters'] = morning + evening

        update_fields['updated_at'] = datetime.utcnow()

        result = db.dairy_production.update_one(
            {'_id': ObjectId(production_id), 'user_id': ObjectId(user_id)},
            {'$set': update_fields}
        )

        if result.matched_count == 0:
            return jsonify({'error': 'Production record not found'}), 404

        production = db.dairy_production.find_one({'_id': ObjectId(production_id)})

        return jsonify({
            'message': 'Production updated successfully',
            'production': serialize_doc(production)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to update production', 'message': str(e)}), 500

# ============================================
# ANALYTICS & INSIGHTS
# ============================================

@dairy_bp.route('/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    """Get dairy analytics and AI insights"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        days = int(request.args.get('days', 30))
        start_date, end_date = get_date_range(days)

        # Get production records
        records = list(db.dairy_production.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        # Get cows
        cows = list(db.dairy_cows.find({'user_id': ObjectId(user_id), 'is_active': True}))

        # Calculate metrics
        total_production = sum(r.get('total_liters', 0) for r in records)
        total_revenue = sum(
            sum(s.get('amount', 0) for s in r.get('sales', []))
            for r in records
        )
        total_expenses = sum(
            sum(r.get('expenses', {}).values())
            for r in records
        )

        avg_production = total_production / len(records) if records else 0
        cost_per_liter = total_expenses / total_production if total_production > 0 else 0

        analytics = {
            'production': {
                'total_liters': total_production,
                'avg_daily': avg_production,
                'days': len(records)
            },
            'financial': {
                'revenue': total_revenue,
                'expenses': total_expenses,
                'profit': total_revenue - total_expenses,
                'cost_per_liter': cost_per_liter
            },
            'cows': {
                'total': len(cows),
                'active': len([c for c in cows if c.get('is_active')])
            }
        }

        # Get AI insights
        ai_data = {
            'production': total_production,
            'cows': len(cows),
            'cost_per_liter': cost_per_liter,
            'price_per_liter': total_revenue / total_production if total_production > 0 else 0,
            'revenue': total_revenue,
            'expenses': total_expenses
        }

        ai_insights = ai_service.get_insights('dairy', ai_data)

        return jsonify({
            'analytics': analytics,
            'insights': ai_insights,
            'period_days': days
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to get analytics', 'message': str(e)}), 500

@dairy_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    """Get dashboard summary"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        # Today's production
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        today_production = db.dairy_production.find_one({
            'user_id': ObjectId(user_id),
            'date': {'$gte': today}
        })

        # Last 7 days
        start_date, end_date = get_date_range(7)
        week_records = list(db.dairy_production.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        # Active cows
        active_cows = db.dairy_cows.count_documents({
            'user_id': ObjectId(user_id),
            'is_active': True
        })

        # Calculate metrics
        today_liters = today_production.get('total_liters', 0) if today_production else 0
        week_production = sum(r.get('total_liters', 0) for r in week_records)
        avg_production = week_production / len(week_records) if week_records else 0

        week_revenue = sum(
            sum(s.get('amount', 0) for s in r.get('sales', []))
            for r in week_records
        )

        return jsonify({
            'today': {
                'production': today_liters,
                'revenue': sum(s.get('amount', 0) for s in today_production.get('sales', [])) if today_production else 0
            },
            'week': {
                'production': week_production,
                'avg_daily': avg_production,
                'revenue': week_revenue
            },
            'cows': {
                'active': active_cows
            }
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to get dashboard', 'message': str(e)}), 500
