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
    """Generate comprehensive Wrapped report for mama mboga business"""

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

    # Calculate comprehensive metrics
    total_spent = sum(p.get('total_cost', 0) for p in purchases)
    total_revenue = sum(s.get('total_revenue', 0) for s in sales)
    total_profit = sum(s.get('profit', 0) for s in sales)
    total_wastage = sum(w.get('total_loss', 0) for w in wastage)
    total_customers = sum(s.get('customer_count', 0) for s in sales)

    # Item-level analytics
    item_sales = {}
    item_quantities = {}
    item_profit = {}

    for sale in sales:
        for item in sale.get('items', []):
            name = item['name']
            item_sales[name] = item_sales.get(name, 0) + item['revenue']
            item_quantities[name] = item_quantities.get(name, 0) + item['quantity_sold']
            item_profit[name] = item_profit.get(name, 0) + item.get('profit', 0)

    top_items = sorted(item_sales.items(), key=lambda x: x[1], reverse=True)[:10]
    most_sold_items = sorted(item_quantities.items(), key=lambda x: x[1], reverse=True)[:5]
    most_profitable = sorted(item_profit.items(), key=lambda x: x[1], reverse=True)[:5]

    # Monthly breakdown
    monthly_revenue = {}
    monthly_profit = {}
    monthly_wastage = {}

    for sale in sales:
        month = sale['date'].strftime('%B')
        monthly_revenue[month] = monthly_revenue.get(month, 0) + sale.get('total_revenue', 0)
        monthly_profit[month] = monthly_profit.get(month, 0) + sale.get('profit', 0)

    for waste in wastage:
        month = waste['date'].strftime('%B')
        monthly_wastage[month] = monthly_wastage.get(month, 0) + waste.get('total_loss', 0)

    best_month = max(monthly_revenue.items(), key=lambda x: x[1]) if monthly_revenue else ('N/A', 0)
    worst_month = min(monthly_revenue.items(), key=lambda x: x[1]) if monthly_revenue else ('N/A', 0)

    # Best and worst days
    best_day = max(sales, key=lambda x: x.get('total_revenue', 0)) if sales else None
    worst_day = min(sales, key=lambda x: x.get('total_revenue', 0)) if sales else None

    # Wastage analytics
    wastage_by_item = {}
    for waste in wastage:
        item = waste['item_name']
        wastage_by_item[item] = wastage_by_item.get(item, 0) + waste.get('total_loss', 0)

    most_wasted = sorted(wastage_by_item.items(), key=lambda x: x[1], reverse=True)[:5]

    # Purchase patterns
    total_purchase_items = sum(len(p.get('items', [])) for p in purchases)
    avg_purchase_value = total_spent / len(purchases) if purchases else 0

    # Sales patterns
    total_sales_items = sum(len(s.get('items', [])) for s in sales)
    avg_sale_value = total_revenue / len(sales) if sales else 0
    avg_customers_per_day = total_customers / len(sales) if sales else 0

    # ROI and efficiency metrics
    roi = ((total_revenue - total_spent) / total_spent * 100) if total_spent > 0 else 0
    efficiency_score = round((total_profit / (total_spent + total_wastage) * 100), 2) if (total_spent + total_wastage) > 0 else 0

    # Quarterly breakdown
    quarters = {
        'Q1': {'revenue': 0, 'profit': 0, 'months': ['January', 'February', 'March']},
        'Q2': {'revenue': 0, 'profit': 0, 'months': ['April', 'May', 'June']},
        'Q3': {'revenue': 0, 'profit': 0, 'months': ['July', 'August', 'September']},
        'Q4': {'revenue': 0, 'profit': 0, 'months': ['October', 'November', 'December']}
    }

    for quarter, data in quarters.items():
        for month in data['months']:
            data['revenue'] += monthly_revenue.get(month, 0)
            data['profit'] += monthly_profit.get(month, 0)

    best_quarter = max(quarters.items(), key=lambda x: x[1]['revenue'])[0] if any(q['revenue'] > 0 for q in quarters.values()) else 'N/A'

    return {
        'highlights': {
            'total_revenue': round(total_revenue, 2),
            'total_profit': round(total_profit, 2),
            'total_invested': round(total_spent, 2),
            'total_wastage': round(total_wastage, 2),
            'wastage_percentage': round(total_wastage / total_spent * 100, 2) if total_spent > 0 else 0,
            'operating_days': len(sales),
            'purchase_days': len(purchases),
            'total_customers_served': total_customers,
            'avg_daily_revenue': round(total_revenue / len(sales), 2) if sales else 0,
            'avg_daily_profit': round(total_profit / len(sales), 2) if sales else 0,
            'return_on_investment': round(roi, 2),
            'efficiency_score': efficiency_score
        },
        'milestones': {
            'best_month': {
                'month': best_month[0],
                'revenue': round(best_month[1], 2)
            },
            'worst_month': {
                'month': worst_month[0],
                'revenue': round(worst_month[1], 2)
            },
            'best_day': {
                'date': best_day['date'].strftime('%B %d, %Y') if best_day else 'N/A',
                'revenue': round(best_day.get('total_revenue', 0), 2) if best_day else 0,
                'profit': round(best_day.get('profit', 0), 2) if best_day else 0
            },
            'top_revenue_items': [{'name': name, 'revenue': round(revenue, 2)} for name, revenue in top_items[:5]],
            'most_sold_items': [{'name': name, 'quantity': round(qty, 1), 'unit': 'kg'} for name, qty in most_sold_items],
            'most_profitable_items': [{'name': name, 'profit': round(profit, 2)} for name, profit in most_profitable[:5]],
            'best_quarter': best_quarter
        },
        'analytics': {
            'monthly_breakdown': [
                {
                    'month': month,
                    'revenue': round(monthly_revenue.get(month, 0), 2),
                    'profit': round(monthly_profit.get(month, 0), 2),
                    'wastage': round(monthly_wastage.get(month, 0), 2)
                }
                for month in ['January', 'February', 'March', 'April', 'May', 'June',
                             'July', 'August', 'September', 'October', 'November', 'December']
            ],
            'quarterly_performance': [
                {'quarter': q, 'revenue': round(data['revenue'], 2), 'profit': round(data['profit'], 2)}
                for q, data in quarters.items()
            ],
            'wastage_by_item': [{'item': item, 'loss': round(loss, 2)} for item, loss in most_wasted],
            'purchase_insights': {
                'total_purchases': len(purchases),
                'avg_purchase_value': round(avg_purchase_value, 2),
                'total_items_purchased': total_purchase_items
            },
            'sales_insights': {
                'total_sales': len(sales),
                'avg_sale_value': round(avg_sale_value, 2),
                'total_items_sold': total_sales_items,
                'avg_customers_per_day': round(avg_customers_per_day, 1)
            }
        },
        'growth': {
            'profit_margin': round(total_profit / total_revenue * 100, 2) if total_revenue > 0 else 0,
            'wastage_control': 'excellent' if (total_wastage / total_spent * 100) < 10 else 'good' if (total_wastage / total_spent * 100) < 20 else 'needs improvement',
            'roi_percentage': round(roi, 2),
            'efficiency_rating': 'excellent' if efficiency_score > 80 else 'good' if efficiency_score > 60 else 'fair' if efficiency_score > 40 else 'needs improvement'
        },
        'achievements': {
            'total_kgs_sold': round(sum(item_quantities.values()), 1),
            'unique_products': len(item_sales),
            'business_days': len(sales),
            'consistency_score': round((len(sales) / 365) * 100, 1),
            'customer_reach': total_customers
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
        analytics = report.get('analytics', {})
        achievements = report.get('achievements', {})

        # Create detailed prompt based on business type
        if business_type == 'mama_mboga':
            business_context = "vegetable vendor (mama mboga)"
            key_metrics = f"""
            - Total Revenue: KES {highlights.get('total_revenue', 0):,.2f}
            - Total Profit: KES {highlights.get('total_profit', 0):,.2f}
            - Profit Margin: {growth.get('profit_margin', 0)}%
            - ROI: {growth.get('roi_percentage', 0)}%
            - Operating Days: {highlights.get('operating_days', 0)}
            - Customers Served: {highlights.get('total_customers_served', 0)}
            - Wastage Control: {growth.get('wastage_control', 'N/A')}
            - Efficiency Rating: {growth.get('efficiency_rating', 'N/A')}
            - Best Month: {milestones.get('best_month', {}).get('month', 'N/A')}
            - Total Kgs Sold: {achievements.get('total_kgs_sold', 0)} kg
            """
        elif business_type == 'dairy':
            business_context = "dairy farmer"
            key_metrics = f"""
            - Total Milk Produced: {highlights.get('total_milk_produced', 0)} liters
            - Total Revenue: KES {highlights.get('total_revenue', 0):,.2f}
            - Total Profit: KES {highlights.get('total_profit', 0):,.2f}
            - Active Cows: {highlights.get('total_cows', 0)}
            - Best Month: {milestones.get('best_month', {}).get('month', 'N/A')}
            """
        elif business_type == 'retail':
            business_context = "retail shop (duka) owner"
            key_metrics = f"""
            - Total Sales: KES {highlights.get('total_sales', 0):,.2f}
            - Total Profit: KES {highlights.get('total_profit', 0):,.2f}
            - Transactions: {highlights.get('total_transactions', 0)}
            - Products Sold: {highlights.get('total_products', 0)}
            - Customers: {highlights.get('total_customers', 0)}
            """
        else:  # salon
            business_context = "salon/barbershop owner"
            key_metrics = f"""
            - Total Revenue: KES {highlights.get('total_revenue', 0):,.2f}
            - Services Provided: {highlights.get('total_services', 0)}
            - Appointments: {highlights.get('total_appointments', 0)}
            - Staff: {highlights.get('staff_count', 0)}
            """

        prompt = f"""
        You are creating an inspiring, personalized Spotify Wrapped-style year-end summary for a Kenyan {business_context} for {year}.

        BUSINESS PERFORMANCE IN {year}:
        {key_metrics}

        TOP ACHIEVEMENTS:
        {milestones}

        GROWTH INDICATORS:
        {growth}

        Create a warm, motivational, and COMPREHENSIVE summary (200-250 words) that:

        1. **Celebrates Major Wins**: Start with an exciting opener celebrating their biggest achievement
        2. **Tells Their Story**: Narrate their year's journey with specific numbers and milestones
        3. **Highlights Standout Moments**: Mention their best month, top products/services, customer reach
        4. **Recognizes Hard Work**: Acknowledge the hustle, consistency, and dedication
        5. **Provides Context**: Compare to typical Kenyan businesses in this sector
        6. **Offers Insights**: Note what worked well (high ROI, low wastage, good margins, etc.)
        7. **Looks Forward**: End with encouraging, actionable advice for {year + 1}

        IMPORTANT GUIDELINES:
        - Use Kenyan context and cultural references (e.g., "hustle", "soko", specific markets)
        - Be warm and personal, as if talking to a friend
        - Include ALL the impressive numbers (revenue, profit, customers, products sold)
        - Make them feel PROUD of their achievements
        - Use emojis sparingly (2-3 max) only if appropriate
        - Address challenges positively (e.g., wastage control efforts)
        - End with forward-looking motivation for next year

        Write in a friendly, congratulatory tone that makes them excited to share this with others!
        """

        if ai_service.model:
            response = ai_service.model.generate_content(prompt)
            return response.text
        else:
            # Fallback summary with actual data
            revenue = highlights.get('total_revenue', 0)
            profit = highlights.get('total_profit', 0)
            return f"Congratulations on an incredible {year}! You generated KES {revenue:,.2f} in revenue and KES {profit:,.2f} in profit. Your dedication and hard work have paid off. Here's to an even more successful {year + 1}!"

    except Exception as e:
        return f"Amazing year! You've made significant progress in {year}. Keep up the excellent work!"
