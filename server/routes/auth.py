from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from database import get_db
from utils.helpers import hash_password, verify_password, serialize_doc, validate_email, validate_phone
from datetime import datetime
from bson import ObjectId

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    """Register a new user with business module selection"""
    try:
        data = request.get_json()

        # Validate required fields
        required_fields = ['email', 'password', 'first_name', 'last_name', 'phone', 'business']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        # Validate email
        if not validate_email(data['email']):
            return jsonify({'error': 'Invalid email format'}), 400

        # Validate phone
        if not validate_phone(data['phone']):
            return jsonify({'error': 'Invalid phone number format. Use +254... or 07... format'}), 400

        # Validate business data
        business = data['business']
        if 'name' not in business or 'type' not in business:
            return jsonify({'error': 'Business name and type are required'}), 400

        valid_types = ['dairy', 'retail', 'mama_mboga', 'salon']
        if business['type'] not in valid_types:
            return jsonify({'error': f'Invalid business type. Must be one of: {", ".join(valid_types)}'}), 400

        db = get_db()

        # Check if user already exists
        if db.users.find_one({'email': data['email']}):
            return jsonify({'error': 'Email already registered'}), 400

        # Hash password
        hashed_password = hash_password(data['password'])

        # Create user document
        user = {
            'email': data['email'],
            'password': hashed_password,
            'first_name': data['first_name'],
            'last_name': data['last_name'],
            'phone': data['phone'],
            'business': {
                'name': business['name'],
                'type': business['type'],  # Primary module for backwards compatibility
                'location': business.get('location', ''),
                'modules': [business['type']],  # Support multiple modules
                'module_config': {
                    'features_enabled': [],
                    'custom_fields': {}
                }
            },
            'subscription': {
                'plan': 'free',
                'start_date': datetime.utcnow(),
                'features': []
            },
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        # Insert user
        result = db.users.insert_one(user)
        user['_id'] = result.inserted_id

        # Generate JWT token
        access_token = create_access_token(identity=str(user['_id']))

        return jsonify({
            'message': 'User registered successfully',
            'access_token': access_token,
            'user': serialize_doc({
                '_id': user['_id'],
                'email': user['email'],
                'first_name': user['first_name'],
                'last_name': user['last_name'],
                'business': user['business']
            })
        }), 201

    except Exception as e:
        return jsonify({'error': 'Registration failed', 'message': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    """Login user"""
    try:
        data = request.get_json()

        # Validate required fields
        if 'email' not in data or 'password' not in data:
            return jsonify({'error': 'Email and password are required'}), 400

        db = get_db()

        # Find user
        user = db.users.find_one({'email': data['email']})
        if not user:
            return jsonify({'error': 'Invalid email or password'}), 401

        # Verify password
        if not verify_password(data['password'], user['password']):
            return jsonify({'error': 'Invalid email or password'}), 401

        # Generate JWT token
        access_token = create_access_token(identity=str(user['_id']))

        return jsonify({
            'message': 'Login successful',
            'access_token': access_token,
            'user': serialize_doc({
                '_id': user['_id'],
                'email': user['email'],
                'first_name': user['first_name'],
                'last_name': user['last_name'],
                'phone': user['phone'],
                'business': user['business']
            })
        }), 200

    except Exception as e:
        return jsonify({'error': 'Login failed', 'message': str(e)}), 500

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    """Get current user details"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        user = db.users.find_one({'_id': ObjectId(user_id)})
        if not user:
            return jsonify({'error': 'User not found'}), 404

        return jsonify({
            'user': serialize_doc({
                '_id': user['_id'],
                'email': user['email'],
                'first_name': user['first_name'],
                'last_name': user['last_name'],
                'phone': user['phone'],
                'business': user['business'],
                'subscription': user.get('subscription', {})
            })
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch user', 'message': str(e)}), 500

@auth_bp.route('/update-profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """Update user profile"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        # Fields that can be updated
        update_fields = {}
        if 'first_name' in data:
            update_fields['first_name'] = data['first_name']
        if 'last_name' in data:
            update_fields['last_name'] = data['last_name']
        if 'phone' in data:
            if validate_phone(data['phone']):
                update_fields['phone'] = data['phone']
            else:
                return jsonify({'error': 'Invalid phone number format'}), 400
        if 'business' in data:
            update_fields['business'] = data['business']

        if not update_fields:
            return jsonify({'error': 'No fields to update'}), 400

        update_fields['updated_at'] = datetime.utcnow()

        # Update user
        result = db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': update_fields}
        )

        if result.modified_count == 0:
            return jsonify({'error': 'No changes made'}), 400

        # Fetch updated user
        user = db.users.find_one({'_id': ObjectId(user_id)})

        return jsonify({
            'message': 'Profile updated successfully',
            'user': serialize_doc({
                '_id': user['_id'],
                'email': user['email'],
                'first_name': user['first_name'],
                'last_name': user['last_name'],
                'phone': user['phone'],
                'business': user['business']
            })
        }), 200

    except Exception as e:
        return jsonify({'error': 'Update failed', 'message': str(e)}), 500

@auth_bp.route('/modules', methods=['GET'])
@jwt_required()
def get_modules():
    """Get user's active modules"""
    try:
        user_id = get_jwt_identity()
        db = get_db()

        user = db.users.find_one({'_id': ObjectId(user_id)})
        if not user:
            return jsonify({'error': 'User not found'}), 404

        modules = user.get('business', {}).get('modules', [user.get('business', {}).get('type')])

        return jsonify({
            'modules': modules,
            'primary_module': user.get('business', {}).get('type')
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to fetch modules', 'message': str(e)}), 500

@auth_bp.route('/modules/add', methods=['POST'])
@jwt_required()
def add_module():
    """Add a new module to user's account"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        if 'module' not in data:
            return jsonify({'error': 'Module type is required'}), 400

        module = data['module']
        valid_types = ['dairy', 'retail', 'mama_mboga', 'salon']
        if module not in valid_types:
            return jsonify({'error': f'Invalid module type. Must be one of: {", ".join(valid_types)}'}), 400

        user = db.users.find_one({'_id': ObjectId(user_id)})
        if not user:
            return jsonify({'error': 'User not found'}), 404

        # Get current modules
        current_modules = user.get('business', {}).get('modules', [user.get('business', {}).get('type')])

        if module in current_modules:
            return jsonify({'error': 'Module already added'}), 400

        # Add new module
        current_modules.append(module)

        # Update user
        result = db.users.update_one(
            {'_id': ObjectId(user_id)},
            {
                '$set': {
                    'business.modules': current_modules,
                    'updated_at': datetime.utcnow()
                }
            }
        )

        if result.modified_count == 0:
            return jsonify({'error': 'Failed to add module'}), 500

        return jsonify({
            'message': f'Module {module} added successfully',
            'modules': current_modules
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to add module', 'message': str(e)}), 500

@auth_bp.route('/modules/remove', methods=['POST'])
@jwt_required()
def remove_module():
    """Remove a module from user's account"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        db = get_db()

        if 'module' not in data:
            return jsonify({'error': 'Module type is required'}), 400

        module = data['module']

        user = db.users.find_one({'_id': ObjectId(user_id)})
        if not user:
            return jsonify({'error': 'User not found'}), 404

        # Get current modules
        current_modules = user.get('business', {}).get('modules', [user.get('business', {}).get('type')])

        # Don't allow removing the primary module if it's the only one
        if len(current_modules) == 1:
            return jsonify({'error': 'Cannot remove the only module. Add another module first.'}), 400

        if module not in current_modules:
            return jsonify({'error': 'Module not found'}), 404

        # Remove module
        current_modules.remove(module)

        # Update user
        result = db.users.update_one(
            {'_id': ObjectId(user_id)},
            {
                '$set': {
                    'business.modules': current_modules,
                    'updated_at': datetime.utcnow()
                }
            }
        )

        if result.modified_count == 0:
            return jsonify({'error': 'Failed to remove module'}), 500

        return jsonify({
            'message': f'Module {module} removed successfully',
            'modules': current_modules
        }), 200

    except Exception as e:
        return jsonify({'error': 'Failed to remove module', 'message': str(e)}), 500
