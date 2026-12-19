from flask import Blueprint, jsonify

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
    # Mirrors the pinned repositories on https://github.com/Hamed-Ej
    return jsonify([
        {
            'name': 'Portfolio',
            'desc': 'Personal portfolio and blog: a Next.js frontend with a Flask + SQLite content API, self-hosted on a Freestyle VM.',
            'url': 'https://github.com/Hamed-Ej/Portfolio'
        },
        {
            'name': 'rpdf',
            'desc': 'A fast, minimal, native PDF reader for Windows built in Rust with GPUI and hayro.',
            'url': 'https://github.com/Hamed-Ej/rpdf'
        },
        {
            'name': 'Password-Generator',
            'desc': 'A flexible, user-friendly password generator with multiple generation modes, built with Python and Streamlit.',
            'url': 'https://github.com/Hamed-Ej/Password-Generator'
        },
        {
            'name': 'cli-chat-bot',
            'desc': 'A lightweight, terminal-based AI chatbot with streaming responses, token validation, automated conversation summarization, and token usage cost tracking.',
            'url': 'https://github.com/Hamed-Ej/cli-chat-bot'
        },
        {
            'name': 'ai-agent',
            'desc': 'A small chat-based function-calling agent with a tiny calculator utility.',
            'url': 'https://github.com/Hamed-Ej/ai-agent'
        },
        {
            'name': 'telegram-rate-bot',
            'desc': 'Hourly Telegram post of the Iranian free-market dollar (TGJU) and USDT (Exir) rates, deployed as a systemd timer on a Freestyle VM.',
            'url': 'https://github.com/Hamed-Ej/telegram-rate-bot'
        }
    ])

