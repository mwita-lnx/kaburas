from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from database import init_db

def create_app():
    """Application factory"""
    app = Flask(__name__)
    app.config.from_object(Config)

    # Initialize extensions
    CORS(app, origins=Config.CORS_ORIGINS)
    JWTManager(app)

    # Initialize database
    init_db(app)

    # Register blueprints
    from routes.auth import auth_bp
    from routes.dairy import dairy_bp
    from routes.retail import retail_bp
    from routes.mama_mboga import mama_mboga_bp
    from routes.salon import salon_bp
    from routes.analytics import analytics_bp
    from routes.wrapped import wrapped_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(dairy_bp, url_prefix='/api/dairy')
    app.register_blueprint(retail_bp, url_prefix='/api/retail')
    app.register_blueprint(mama_mboga_bp, url_prefix='/api/mboga')
    app.register_blueprint(salon_bp, url_prefix='/api/salon')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(wrapped_bp, url_prefix='/api/wrapped')

    # Health check
    @app.route('/api/health')
    def health():
        return {'status': 'ok', 'message': 'BizWrapped AI API is running'}

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=Config.PORT, debug=Config.DEBUG)
