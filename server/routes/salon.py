from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
from utils.helpers import serialize_doc, get_date_range
from services.ai_service import ai_service
from datetime import datetime
from bson import ObjectId

salon_bp = Blueprint('salon', __name__)

# ============================================
# SERVICE MANAGEMENT
# ============================================

@salon_bp.route('/services', methods=['GET'])
@jwt_required()
def get_services():
    """Get all services offered"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        services = list(db.salon_services.find({'user_id': ObjectId(user_id)}))

        return jsonify({
            'services': serialize_doc(services),
            'total': len(services)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch services', 'message': str(e)}), 500

@salon_bp.route('/services', methods=['POST'])
@jwt_required()
def add_service():
    """Add new service"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        required = ['name', 'price', 'duration']
        for field in required:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        service = {
            'user_id': ObjectId(user_id),
            'name': data['name'],
            'category': data.get('category', 'general'),
            'price': float(data['price']),
            'duration': int(data['duration']),  # in minutes
            'description': data.get('description', ''),
            'is_active': True,
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = db.salon_services.insert_one(service)
        service['_id'] = result.inserted_id

        return jsonify({
            'message': 'Service added successfully',
            'service': serialize_doc(service)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to add service', 'message': str(e)}), 500

@salon_bp.route('/services/<service_id>', methods=['PUT'])
@jwt_required()
def update_service(service_id):
    """Update service information"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        update_fields = {}
        allowed_fields = ['name', 'category', 'price', 'duration', 'description', 'is_active']

        for field in allowed_fields:
            if field in data:
                update_fields[field] = data[field]

        if not update_fields:
            return jsonify({'error': 'No fields to update'}), 400

        update_fields['updated_at'] = datetime.utcnow()

        result = db.salon_services.update_one(
            {'_id': ObjectId(service_id), 'user_id': ObjectId(user_id)},
            {'$set': update_fields}
        )

        if result.matched_count == 0:
            return jsonify({'error': 'Service not found'}), 404

        service = db.salon_services.find_one({'_id': ObjectId(service_id)})

        return jsonify({
            'message': 'Service updated successfully',
            'service': serialize_doc(service)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to update service', 'message': str(e)}), 500

# ============================================
# APPOINTMENT MANAGEMENT
# ============================================

@salon_bp.route('/appointments', methods=['GET'])
@jwt_required()
def get_appointments():
    """Get appointments"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        days = int(request.args.get('days', 7))
        start_date, end_date = get_date_range(days)

        appointments = list(db.salon_appointments.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }).sort('date', -1))

        return jsonify({
            'appointments': serialize_doc(appointments),
            'total': len(appointments)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch appointments', 'message': str(e)}), 500

@salon_bp.route('/appointments', methods=['POST'])
@jwt_required()
def create_appointment():
    """Create new appointment"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        required = ['customer_name', 'service_id', 'date', 'time']
        for field in required:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        # Get service details
        service = db.salon_services.find_one({
            '_id': ObjectId(data['service_id']),
            'user_id': ObjectId(user_id)
        })

        if not service:
            return jsonify({'error': 'Service not found'}), 404

        appointment_date = datetime.fromisoformat(data['date'].replace('Z', '+00:00'))

        appointment = {
            'user_id': ObjectId(user_id),
            'customer_name': data['customer_name'],
            'customer_phone': data.get('customer_phone', ''),
            'service_id': ObjectId(data['service_id']),
            'service_name': service['name'],
            'service_price': service['price'],
            'service_duration': service['duration'],
            'date': appointment_date,
            'time': data['time'],
            'status': data.get('status', 'scheduled'),  # scheduled, completed, cancelled
            'staff_id': ObjectId(data['staff_id']) if data.get('staff_id') else None,
            'notes': data.get('notes', ''),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = db.salon_appointments.insert_one(appointment)
        appointment['_id'] = result.inserted_id

        return jsonify({
            'message': 'Appointment created successfully',
            'appointment': serialize_doc(appointment)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to create appointment', 'message': str(e)}), 500

@salon_bp.route('/appointments/<appointment_id>', methods=['PUT'])
@jwt_required()
def update_appointment(appointment_id):
    """Update appointment"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        update_fields = {}
        allowed_fields = ['status', 'date', 'time', 'staff_id', 'notes']

        for field in allowed_fields:
            if field in data:
                if field == 'staff_id' and data[field]:
                    update_fields[field] = ObjectId(data[field])
                elif field == 'date':
                    update_fields[field] = datetime.fromisoformat(data[field].replace('Z', '+00:00'))
                else:
                    update_fields[field] = data[field]

        update_fields['updated_at'] = datetime.utcnow()

        result = db.salon_appointments.update_one(
            {'_id': ObjectId(appointment_id), 'user_id': ObjectId(user_id)},
            {'$set': update_fields}
        )

        if result.matched_count == 0:
            return jsonify({'error': 'Appointment not found'}), 404

        appointment = db.salon_appointments.find_one({'_id': ObjectId(appointment_id)})

        return jsonify({
            'message': 'Appointment updated successfully',
            'appointment': serialize_doc(appointment)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to update appointment', 'message': str(e)}), 500

# ============================================
# TRANSACTION MANAGEMENT (Walk-ins)
# ============================================

@salon_bp.route('/transactions', methods=['GET'])
@jwt_required()
def get_transactions():
    """Get service transactions"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        days = int(request.args.get('days', 7))
        start_date, end_date = get_date_range(days)

        transactions = list(db.salon_transactions.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }).sort('date', -1))

        total_revenue = sum(t.get('total_amount', 0) for t in transactions)

        return jsonify({
            'transactions': serialize_doc(transactions),
            'summary': {
                'total_revenue': total_revenue,
                'count': len(transactions)
            }
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch transactions', 'message': str(e)}), 500

@salon_bp.route('/transactions', methods=['POST'])
@jwt_required()
def record_transaction():
    """Record service transaction (walk-in or completed appointment)"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        if 'services' not in data or not data['services']:
            return jsonify({'error': 'Services are required'}), 400

        # Calculate total
        total_amount = 0
        services_list = []

        for service in data['services']:
            service_doc = db.salon_services.find_one({
                '_id': ObjectId(service['service_id']),
                'user_id': ObjectId(user_id)
            })

            if not service_doc:
                return jsonify({'error': f'Service {service["service_id"]} not found'}), 404

            amount = service.get('amount', service_doc['price'])
            total_amount += amount

            services_list.append({
                'service_id': ObjectId(service['service_id']),
                'service_name': service_doc['name'],
                'amount': amount,
                'staff_id': ObjectId(service['staff_id']) if service.get('staff_id') else None
            })

        transaction = {
            'user_id': ObjectId(user_id),
            'date': datetime.utcnow(),
            'customer_name': data.get('customer_name', 'Walk-in'),
            'customer_phone': data.get('customer_phone', ''),
            'services': services_list,
            'total_amount': total_amount,
            'payment_method': data.get('payment_method', 'cash'),
            'notes': data.get('notes', ''),
            'created_at': datetime.utcnow()
        }

        result = db.salon_transactions.insert_one(transaction)
        transaction['_id'] = result.inserted_id

        return jsonify({
            'message': 'Transaction recorded successfully',
            'transaction': serialize_doc(transaction)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to record transaction', 'message': str(e)}), 500

# ============================================
# STAFF MANAGEMENT
# ============================================

@salon_bp.route('/staff', methods=['GET'])
@jwt_required()
def get_staff():
    """Get all staff members"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        staff = list(db.salon_staff.find({'user_id': ObjectId(user_id)}))

        return jsonify({
            'staff': serialize_doc(staff),
            'total': len(staff)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch staff', 'message': str(e)}), 500

@salon_bp.route('/staff', methods=['POST'])
@jwt_required()
def add_staff():
    """Add new staff member"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        required = ['name', 'phone', 'role']
        for field in required:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        staff = {
            'user_id': ObjectId(user_id),
            'name': data['name'],
            'phone': data['phone'],
            'role': data['role'],
            'specialties': data.get('specialties', []),
            'commission_rate': data.get('commission_rate', 0),
            'is_active': True,
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = db.salon_staff.insert_one(staff)
        staff['_id'] = result.inserted_id

        return jsonify({
            'message': 'Staff member added successfully',
            'staff': serialize_doc(staff)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to add staff', 'message': str(e)}), 500

@salon_bp.route('/staff/<staff_id>', methods=['PUT'])
@jwt_required()
def update_staff(staff_id):
    """Update staff member"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        update_fields = {}
        allowed_fields = ['name', 'phone', 'role', 'specialties', 'commission_rate', 'is_active']

        for field in allowed_fields:
            if field in data:
                update_fields[field] = data[field]

        if not update_fields:
            return jsonify({'error': 'No fields to update'}), 400

        update_fields['updated_at'] = datetime.utcnow()

        result = db.salon_staff.update_one(
            {'_id': ObjectId(staff_id), 'user_id': ObjectId(user_id)},
            {'$set': update_fields}
        )

        if result.matched_count == 0:
            return jsonify({'error': 'Staff member not found'}), 404

        staff = db.salon_staff.find_one({'_id': ObjectId(staff_id)})

        return jsonify({
            'message': 'Staff member updated successfully',
            'staff': serialize_doc(staff)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to update staff', 'message': str(e)}), 500

# ============================================
# ANALYTICS & DASHBOARD
# ============================================

@salon_bp.route('/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    """Get salon analytics and AI insights"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        days = int(request.args.get('days', 30))
        start_date, end_date = get_date_range(days)

        # Get transactions
        transactions = list(db.salon_transactions.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        # Get appointments
        appointments = list(db.salon_appointments.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        # Get services and staff
        services = list(db.salon_services.find({'user_id': ObjectId(user_id)}))
        staff = list(db.salon_staff.find({'user_id': ObjectId(user_id), 'is_active': True}))

        # Calculate metrics
        total_revenue = sum(t.get('total_amount', 0) for t in transactions)
        total_services = sum(len(t.get('services', [])) for t in transactions)

        completed_appointments = [a for a in appointments if a.get('status') == 'completed']
        appointment_completion_rate = (len(completed_appointments) / len(appointments) * 100) if appointments else 0

        # Top services
        service_revenue = {}
        for transaction in transactions:
            for service in transaction.get('services', []):
                service_id = str(service['service_id'])
                if service_id not in service_revenue:
                    service_revenue[service_id] = {
                        'name': service['service_name'],
                        'revenue': 0,
                        'count': 0
                    }
                service_revenue[service_id]['revenue'] += service['amount']
                service_revenue[service_id]['count'] += 1

        top_services = sorted(service_revenue.values(), key=lambda x: x['revenue'], reverse=True)[:5]

        analytics = {
            'financial': {
                'total_revenue': total_revenue,
                'avg_daily_revenue': total_revenue / days if days > 0 else 0,
                'total_services': total_services
            },
            'appointments': {
                'total': len(appointments),
                'completed': len(completed_appointments),
                'completion_rate': appointment_completion_rate
            },
            'operations': {
                'total_services_offered': len(services),
                'staff_count': len(staff),
                'avg_transaction_value': total_revenue / len(transactions) if transactions else 0
            },
            'top_services': top_services
        }

        # Get AI insights
        ai_data = {
            'daily_revenue': total_revenue / days if days > 0 else 0,
            'services_count': total_services,
            'top_services': [s['name'] for s in top_services],
            'staff_count': len(staff),
            'completion_rate': appointment_completion_rate
        }

        ai_insights = ai_service.get_insights('salon', ai_data)

        return jsonify({
            'analytics': analytics,
            'insights': ai_insights,
            'period_days': days
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to get analytics', 'message': str(e)}), 500

@salon_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    """Get dashboard summary"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        # Today's data
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        today_transactions = list(db.salon_transactions.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': today}
        }))

        today_appointments = list(db.salon_appointments.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': today}
        }))

        # Week data
        start_date, end_date = get_date_range(7)
        week_transactions = list(db.salon_transactions.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        week_appointments = list(db.salon_appointments.find({
            'user_id': ObjectId(user_id),
            'date': {'$gte': start_date, '$lte': end_date}
        }))

        # Staff count
        staff_count = db.salon_staff.count_documents({
            'user_id': ObjectId(user_id),
            'is_active': True
        })

        # Calculate today's metrics
        today_revenue = sum(t.get('total_amount', 0) for t in today_transactions)
        today_services = sum(len(t.get('services', [])) for t in today_transactions)
        today_pending = len([a for a in today_appointments if a.get('status') == 'scheduled'])

        # Calculate week metrics
        week_revenue = sum(t.get('total_amount', 0) for t in week_transactions)
        week_services = sum(len(t.get('services', [])) for t in week_transactions)

        return jsonify({
            'today': {
                'revenue': today_revenue,
                'services': today_services,
                'appointments': len(today_appointments),
                'pending_appointments': today_pending
            },
            'week': {
                'revenue': week_revenue,
                'services': week_services,
                'appointments': len(week_appointments),
                'avg_daily_revenue': week_revenue / 7
            },
            'staff': {
                'active_count': staff_count
            }
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to get dashboard', 'message': str(e)}), 500
