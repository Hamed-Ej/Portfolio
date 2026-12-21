from flask import Blueprint, jsonify

from ..projects import get_pinned_projects

data_bp = Blueprint('data_bp', __name__)

@data_bp.route('/status', methods=['GET'])
def get_status():
    return jsonify({'status': 'online', 'message': 'Hamed Ejbari Portfolio Backend API'})

@data_bp.route('/profile', methods=['GET'])
def get_profile():
    return jsonify({
        'bio': 'Developer and health teacher in Zahedan, Iran. I build open-source tools, from Python scripts to a PDF reader for Windows.',
        'skills': [
            {'id': '01', 'name': 'Linux', 'detail': 'I run my own servers and host my projects on Linux.'},
            {'id': '02', 'name': 'Python', 'detail': 'I write scripts to automate repetitive tasks and build APIs with Flask.'},
            {'id': '03', 'name': 'Hardware', 'detail': 'I like exploring how operating systems talk to hardware.'}
        ]
    })

@data_bp.route('/projects', methods=['GET'])
def get_projects():
    # Pulled from the pinned repositories on https://github.com/Hamed-Ej
    # (cached, with stale/static fallback when GitHub is unreachable).
    return jsonify(get_pinned_projects())

