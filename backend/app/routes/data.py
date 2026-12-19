from flask import Blueprint, jsonify

from ..projects import get_pinned_projects

data_bp = Blueprint('data_bp', __name__)

@data_bp.route('/status', methods=['GET'])
def get_status():
    return jsonify({'status': 'online', 'message': 'Hamed Ejbari Portfolio Backend API'})

@data_bp.route('/profile', methods=['GET'])
def get_profile():
    return jsonify({
        'bio': 'Health teacher and systems engineer based in Zahedan. Focused on clear teaching and reliable infrastructure.',
        'skills': [
            {'id': '01', 'name': 'Linux', 'detail': 'Servers, networking and self-hosting.'},
            {'id': '02', 'name': 'Python', 'detail': 'Automation, backends and tooling.'},
            {'id': '03', 'name': 'Hardware', 'detail': 'From components to operating systems.'}
        ]
    })

@data_bp.route('/projects', methods=['GET'])
def get_projects():
    # Pulled from the pinned repositories on https://github.com/Hamed-Ej
    # (cached, with stale/static fallback when GitHub is unreachable).
    return jsonify(get_pinned_projects())

