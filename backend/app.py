import os
from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS

from routes.api import api_bp

load_dotenv()


def create_app() -> Flask:
    """Create and configure the Flask REST API application."""
    app = Flask(__name__)
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-secret-change-in-production')
    app.config['MAX_CONTENT_LENGTH'] = 6 * 1024 * 1024  # 6 MB request cap

    raw_origins = os.getenv('FRONTEND_ORIGIN', 'http://localhost:5173')
    allowed_origins = [origin.strip() for origin in raw_origins.split(',') if origin.strip()]
    if 'http://localhost:5173' in allowed_origins and 'http://127.0.0.1:5173' not in allowed_origins:
        allowed_origins.append('http://127.0.0.1:5173')

    CORS(app, resources={r'/api/*': {'origins': allowed_origins}})
    app.register_blueprint(api_bp)

    @app.errorhandler(404)
    def not_found(_err):
        return jsonify({'error': 'Resource not found'}), 404

    @app.errorhandler(413)
    def payload_too_large(_err):
        return jsonify({'error': 'Uploaded payload exceeds maximum size'}), 413

    @app.errorhandler(500)
    def server_error(_err):
        return jsonify({'error': 'Internal server error'}), 500

    return app


app = create_app()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
