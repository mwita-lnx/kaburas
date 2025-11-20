from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
from utils.helpers import serialize_doc
from services.ai_service import ai_service
from datetime import datetime, timedelta
from bson import ObjectId

wrapped_bp = Blueprint('wrapped', __name__)

# ============================================
# WRAPPED REPORT GENERATION
# ============================================

@wrapped_bp.route('/generate', methods=['POST'])
@jwt_required()
def generate_wrapped_report():
    """Generate year-end Wrapped report for user"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        # Get user info
        user = db.users.find_one({'_id': ObjectId(user_id)})
        if not user:
            return jsonify({'error': 'User not found'}), 404

        business_type = user.get('business', {}).get('type')
        year = data.get('year', datetime.utcnow().year)

        # Define date range for the year
        start_date = datetime(year, 1, 1)
        end_date = datetime(year, 12, 31, 23, 59, 59)

        # Generate report based on business type
        if business_type == 'dairy':
            report = _generate_dairy_wrapped(db, user_id, start_date, end_date, year)
        elif business_type == 'retail':
            report = _generate_retail_wrapped(db, user_id, start_date, end_date, year)
        elif business_type == 'mama_mboga':
            report = _generate_mboga_wrapped(db, user_id, start_date, end_date, year)
        elif business_type == 'salon':
            report = _generate_salon_wrapped(db, user_id, start_date, end_date, year)
        else:
            return jsonify({'error': 'Invalid business type'}), 400

        # Add user info
        report['user'] = {
            'name': f"{user.get('first_name', '')} {user.get('last_name', '')}",
            'business_name': user.get('business', {}).get('name', ''),
            'business_type': business_type,
            'year': year
        }

        # Get AI-generated year summary
        report['ai_summary'] = _generate_ai_summary(business_type, report, year)

        # Save report to database
        wrapped_report = {
            'user_id': ObjectId(user_id),
            'year': year,
            'business_type': business_type,
            'report': report,
            'created_at': datetime.utcnow()
        }

        result = db.wrapped_reports.insert_one(wrapped_report)
        wrapped_report['_id'] = result.inserted_id

        return jsonify({
            'message': 'Wrapped report generated successfully',
            'report': serialize_doc(wrapped_report)
        }), 201

    except Exception as e:
        return jsonify({'error': 'Failed to generate report', 'message': str(e)}), 500


@wrapped_bp.route('/reports', methods=['GET'])
@jwt_required()
def get_wrapped_reports():
    """Get all wrapped reports for user"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        reports = list(db.wrapped_reports.find({
            'user_id': ObjectId(user_id)
        }).sort('year', -1))

        return jsonify({
            'reports': serialize_doc(reports),
            'total': len(reports)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch reports', 'message': str(e)}), 500


@wrapped_bp.route('/reports/<year>', methods=['GET'])
@jwt_required()
def get_wrapped_report_by_year(year):
    """Get wrapped report for specific year"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        report = db.wrapped_reports.find_one({
            'user_id': ObjectId(user_id),
            'year': int(year)
        })

        if not report:
            return jsonify({'error': 'Report not found for this year'}), 404

        return jsonify({
            'report': serialize_doc(report)
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch report', 'message': str(e)}), 500


# ============================================
# MODULE-SPECIFIC REPORT GENERATORS
# ============================================

def _generate_dairy_wrapped(db, user_id, start_date, end_date, year):
    """Generate Wrapped report for dairy business"""

    # Get all production records
    production_records = list(db.dairy_production.find({
        'user_id': ObjectId(user_id),
        'date': {'$gte': start_date, '$lte': end_date}
    }))

    # Get all cows
    cows = list(db.dairy_cows.find({'user_id': ObjectId(user_id)}))

    # Calculate metrics
    total_production = sum(r.get('total_liters', 0) for r in production_records)
    total_revenue = sum(
        sum(s.get('amount', 0) for s in r.get('sales', []))
        for r in production_records
    )
    total_expenses = sum(
        sum(r.get('expenses', {}).values())
        for r in production_records
    )

    # Find best month
    monthly_production = {}
    for record in production_records:
        month = record['date'].strftime('%B')
        monthly_production[month] = monthly_production.get(month, 0) + record.get('total_liters', 0)

    best_month = max(monthly_production.items(), key=lambda x: x[1]) if monthly_production else ('N/A', 0)

    # Find best day
    best_day = max(production_records, key=lambda x: x.get('total_liters', 0)) if production_records else None

    return {
        'highlights': {
            'total_milk_produced': round(total_production, 2),
            'total_revenue': round(total_revenue, 2),
            'total_profit': round(total_revenue - total_expenses, 2),
            'average_daily_production': round(total_production / 365, 2),
            'total_cows': len(cows),
            'active_days': len(production_records)
        },
        'milestones': {
            'best_month': {
                'month': best_month[0],
                'production': round(best_month[1], 2)
            },
            'best_day': {
                'date': best_day['date'].strftime('%B %d') if best_day else 'N/A',
                'production': round(best_day.get('total_liters', 0), 2) if best_day else 0
            }
        },
        'growth': {
            'production_trend': 'positive' if total_production > 0 else 'neutral',
            'profit_margin': round((total_revenue - total_expenses) / total_revenue * 100, 2) if total_revenue > 0 else 0
        }
    }


def _generate_retail_wrapped(db, user_id, start_date, end_date, year):
    """Generate Wrapped report for retail business"""

    # Get all sales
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
    total_transactions = len(sales)

    # Top products
    product_sales = {}
    for sale in sales:
        for item in sale.get('items', []):
            name = item['product_name']
            product_sales[name] = product_sales.get(name, 0) + item['total']

    top_products = sorted(product_sales.items(), key=lambda x: x[1], reverse=True)[:5]

    # Best month
    monthly_sales = {}
    for sale in sales:
        month = sale['date'].strftime('%B')
        monthly_sales[month] = monthly_sales.get(month, 0) + sale.get('subtotal', 0)

    best_month = max(monthly_sales.items(), key=lambda x: x[1]) if monthly_sales else ('N/A', 0)

    return {
        'highlights': {
            'total_sales': round(total_sales, 2),
            'total_profit': round(total_profit, 2),
            'total_transactions': total_transactions,
            'average_transaction': round(total_sales / total_transactions, 2) if total_transactions > 0 else 0,
            'total_products': len(products),
            'total_customers': len(customers)
        },
        'milestones': {
            'best_month': {
                'month': best_month[0],
                'sales': round(best_month[1], 2)
            },
            'top_products': [{'name': name, 'revenue': round(revenue, 2)} for name, revenue in top_products[:3]]
        },
        'growth': {
            'profit_margin': round(total_profit / total_sales * 100, 2) if total_sales > 0 else 0,
            'customer_growth': len(customers)
        }
    }


def _generate_mboga_wrapped(db, user_id, start_date, end_date, year):
    """Generate Wrapped report for mama mboga business"""

    # Get all purchases, sales, and wastage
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
    total_wastage = sum(w.get('total_loss', 0) for w in wastage)

    # Top items
    item_sales = {}
    for sale in sales:
        for item in sale.get('items', []):
            name = item['name']
            item_sales[name] = item_sales.get(name, 0) + item['revenue']

    top_items = sorted(item_sales.items(), key=lambda x: x[1], reverse=True)[:5]

    # Best month
    monthly_revenue = {}
    for sale in sales:
        month = sale['date'].strftime('%B')
        monthly_revenue[month] = monthly_revenue.get(month, 0) + sale.get('total_revenue', 0)

    best_month = max(monthly_revenue.items(), key=lambda x: x[1]) if monthly_revenue else ('N/A', 0)

    return {
        'highlights': {
            'total_revenue': round(total_revenue, 2),
            'total_profit': round(total_profit, 2),
            'total_invested': round(total_spent, 2),
            'total_wastage': round(total_wastage, 2),
            'wastage_percentage': round(total_wastage / total_spent * 100, 2) if total_spent > 0 else 0,
            'operating_days': len(sales)
        },
        'milestones': {
            'best_month': {
                'month': best_month[0],
                'revenue': round(best_month[1], 2)
            },
            'top_items': [{'name': name, 'revenue': round(revenue, 2)} for name, revenue in top_items[:3]]
        },
        'growth': {
            'profit_margin': round(total_profit / total_revenue * 100, 2) if total_revenue > 0 else 0,
            'wastage_control': 'excellent' if (total_wastage / total_spent * 100) < 10 else 'good' if (total_wastage / total_spent * 100) < 20 else 'needs improvement'
        }
    }


def _generate_salon_wrapped(db, user_id, start_date, end_date, year):
    """Generate Wrapped report for salon business"""

    # Get all transactions and appointments
    transactions = list(db.salon_transactions.find({
        'user_id': ObjectId(user_id),
        'date': {'$gte': start_date, '$lte': end_date}
    }))

    appointments = list(db.salon_appointments.find({
        'user_id': ObjectId(user_id),
        'date': {'$gte': start_date, '$lte': end_date}
    }))

    # Get staff and services
    staff = list(db.salon_staff.find({'user_id': ObjectId(user_id)}))
    services = list(db.salon_services.find({'user_id': ObjectId(user_id)}))

    # Calculate metrics
    total_revenue = sum(t.get('total_amount', 0) for t in transactions)
    total_services = sum(len(t.get('services', [])) for t in transactions)
    completed_appointments = len([a for a in appointments if a.get('status') == 'completed'])

    # Top services
    service_revenue = {}
    for transaction in transactions:
        for service in transaction.get('services', []):
            name = service['service_name']
            service_revenue[name] = service_revenue.get(name, 0) + service['amount']

    top_services = sorted(service_revenue.items(), key=lambda x: x[1], reverse=True)[:5]

    # Best month
    monthly_revenue = {}
    for transaction in transactions:
        month = transaction['date'].strftime('%B')
        monthly_revenue[month] = monthly_revenue.get(month, 0) + transaction.get('total_amount', 0)

    best_month = max(monthly_revenue.items(), key=lambda x: x[1]) if monthly_revenue else ('N/A', 0)

    return {
        'highlights': {
            'total_revenue': round(total_revenue, 2),
            'total_services': total_services,
            'total_appointments': len(appointments),
            'completed_appointments': completed_appointments,
            'average_per_service': round(total_revenue / total_services, 2) if total_services > 0 else 0,
            'staff_count': len(staff)
        },
        'milestones': {
            'best_month': {
                'month': best_month[0],
                'revenue': round(best_month[1], 2)
            },
            'top_services': [{'name': name, 'revenue': round(revenue, 2)} for name, revenue in top_services[:3]]
        },
        'growth': {
            'appointment_completion_rate': round(completed_appointments / len(appointments) * 100, 2) if appointments else 0,
            'customer_satisfaction': 'excellent' if completed_appointments > len(appointments) * 0.8 else 'good'
        }
    }


def _generate_ai_summary(business_type, report, year):
    """Generate AI-powered year summary"""
    try:
        # Prepare data for AI
        highlights = report.get('highlights', {})
        milestones = report.get('milestones', {})
        growth = report.get('growth', {})

        prompt = f"""
        Generate an inspiring year-end summary for a {business_type} business in Kenya for {year}.

        Key metrics:
        {highlights}

        Milestones:
        {milestones}

        Growth indicators:
        {growth}

        Create a concise, motivational summary (max 150 words) that:
        1. Celebrates major achievements
        2. Highlights growth and progress
        3. Provides encouragement for the next year
        4. Uses a warm, personal tone
        5. Includes specific numbers and achievements

        Make it inspiring and Kenyan-context appropriate!
        """

        if ai_service.model:
            response = ai_service.model.generate_content(prompt)
            return response.text
        else:
            return f"Congratulations on completing {year}! Your business showed great progress with consistent operations and growth."

    except Exception as e:
        return f"Amazing year! You've made significant progress in {year}. Keep up the excellent work!"
