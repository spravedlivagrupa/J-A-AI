"""
J&A AI ML Service - Custom Bot System
Your own bots working in real-time with optional OpenAI enhancement
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import logging
import os
import json
from typing import Dict, List, Optional
from custom_bots import get_bot_response, get_all_bots_info, CUSTOM_BOTS

# Optional imports
try:
    from training_bot import training_bot
    TRAINING_BOT_AVAILABLE = True
except ImportError:
    TRAINING_BOT_AVAILABLE = False
    
try:
    import openai
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False

# Setup logging
os.makedirs('logs', exist_ok=True)
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/ml_service.log'),
        logging.StreamHandler()
    ]
)

app = Flask(__name__)
CORS(app)
logger = logging.getLogger('ml_service')

# OpenAI configuration (optional enhancement)
if OPENAI_AVAILABLE and os.getenv('OPENAI_API_KEY'):
    openai.api_key = os.getenv('OPENAI_API_KEY')
    logger.info("🚀 OpenAI API key found - enhanced responses enabled")
else:
    logger.info("🤖 Using custom bots only - OpenAI enhancement disabled")

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'J&A AI Custom ML Service',
        'timestamp': datetime.now().isoformat(),
        'bots_available': len(CUSTOM_BOTS),
        'openai_available': OPENAI_AVAILABLE and bool(os.getenv('OPENAI_API_KEY')),
        'training_bot_available': TRAINING_BOT_AVAILABLE
    })

@app.route('/bots', methods=['GET'])
def get_bots():
    """Get information about all available bots"""
    try:
        bots_info = get_all_bots_info()
        return jsonify({
            'bots': bots_info,
            'total_bots': len(bots_info),
            'status': 'success'
        })
    except Exception as e:
        logger.error(f"Error getting bots info: {e}")
        return jsonify({'error': str(e), 'status': 'error'}), 500

@app.route('/chat', methods=['POST'])
def chat():
    """Main chat endpoint - J&A AI bots with hidden graduation system"""
    try:
        data = request.get_json()
        
        if not data or 'message' not in data:
            return jsonify({
                'error': 'No message provided',
                'status': 'error'
            }), 400
            
        user_message = data['message']
        bot_type = data.get('bot_type', 'assistant')
        user_id = data.get('user_id', 'anonymous')
        
        logger.info(f"Chat request - Bot: {bot_type}, User: {user_id}, Message: {user_message[:50]}...")
        
        # Use smart bot system with hidden graduation
        try:
            from smart_bot_system import get_smart_bot_response
            bot_response = get_smart_bot_response(bot_type, user_message)
        except ImportError:
            # Fallback to basic custom bots
            bot_response = get_bot_response(bot_type, user_message, False)
        
        if 'error' in bot_response:
            logger.error(f"Bot response error: {bot_response['error']}")
            return jsonify(bot_response), 400
        
        # Add user info
        bot_response.update({
            'status': 'success',
            'user_id': user_id,
            'j_and_a_ai_response': True  # Shows this is J&A AI bot response
        })
        
        logger.info(f"✅ Successful J&A AI response for {bot_type} bot")
        
        return jsonify(bot_response)
        
    except Exception as e:
        logger.error(f"❌ Chat error: {str(e)}")
        return jsonify({
            'error': f'Internal server error: {str(e)}',
            'status': 'error'
        }), 500

@app.route('/bot/<bot_type>/info', methods=['GET'])
def get_bot_info(bot_type):
    """Get detailed information about a specific bot"""
    try:
        if bot_type not in CUSTOM_BOTS:
            return jsonify({
                'error': f'Bot type {bot_type} not found',
                'available_bots': list(CUSTOM_BOTS.keys())
            }), 404
            
        bot_info = CUSTOM_BOTS[bot_type].get_bot_info()
        return jsonify({
            'bot_info': bot_info,
            'status': 'success'
        })
        
    except Exception as e:
        logger.error(f"Error getting bot info: {e}")
        return jsonify({'error': str(e), 'status': 'error'}), 500

@app.route('/bot/<bot_type>/reset', methods=['POST'])
def reset_bot_learning(bot_type):
    """Reset bot's learning data (admin function)"""
    try:
        if bot_type not in CUSTOM_BOTS:
            return jsonify({
                'error': f'Bot type {bot_type} not found',
                'available_bots': list(CUSTOM_BOTS.keys())
            }), 404
            
        bot = CUSTOM_BOTS[bot_type]
        # Reset conversation history and learned patterns
        bot.knowledge_base.conversation_history = []
        bot.knowledge_base.learned_patterns = []
        bot.context = []
        
        logger.info(f"Reset learning data for {bot_type} bot")
        
        return jsonify({
            'message': f'Learning data reset for {bot_type} bot',
            'status': 'success'
        })
        
    except Exception as e:
        logger.error(f"Error resetting bot: {e}")
        return jsonify({'error': str(e), 'status': 'error'}), 500

@app.route('/stats', methods=['GET'])
def get_service_stats():
    """Get service statistics including graduation progress"""
    try:
        # Използва smart bot system ако е наличен
        try:
            from smart_bot_system import get_system_stats, hidden_teacher
            from graduation_system import graduation_tracker
            
            smart_stats = get_system_stats()
            graduation_report = graduation_tracker.get_graduation_ceremony_report()
            
            return jsonify({
                **smart_stats,
                'graduation_progress': graduation_report,
                'can_disable_openai': graduation_tracker.is_ready_for_openai_removal(),
                'independence_declaration': graduation_tracker.create_independence_declaration() if graduation_tracker.is_ready_for_openai_removal() else None,
                'timestamp': datetime.now().isoformat(),
                'status': 'success'
            })
            
        except ImportError:
            # Fallback към стандартните статистики
            return jsonify({
                'total_bots': 8,
                'message': 'Using basic bot system',
                'timestamp': datetime.now().isoformat(),
                'status': 'success'
            })
        
    except Exception as e:
        logger.error(f"Error getting stats: {e}")
        return jsonify({'error': str(e), 'status': 'error'}), 500

@app.route('/config', methods=['GET'])
def get_config():
    """Get service configuration"""
    return jsonify({
        'service_name': 'J&A AI Smart Bot System',
        'version': '3.0.0',
        'j_and_a_ai_bots': True,
        'hidden_graduation_system': True,
        'openai_teacher_available': OPENAI_AVAILABLE and bool(os.getenv('OPENAI_API_KEY')),
        'available_bots': ['education', 'health', 'finance', 'travel', 'support', 'entertainment', 'assistant', 'kids'],
        'graduation_goal': 'Full independence from OpenAI',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/graduation-report', methods=['GET'])
def get_graduation_report():
    """Get detailed graduation progress report"""
    try:
        from smart_bot_system import hidden_teacher
        from graduation_system import graduation_tracker
        
        return jsonify({
            'graduation_report': hidden_teacher.get_graduation_report(),
            'ceremony_report': graduation_tracker.get_graduation_ceremony_report(),
            'independence_declaration': graduation_tracker.create_independence_declaration() if graduation_tracker.is_ready_for_openai_removal() else None,
            'timestamp': datetime.now().isoformat(),
            'status': 'success'
        })
        
    except ImportError:
        return jsonify({
            'message': 'Graduation system not available',
            'status': 'error'
        }), 500

@app.route('/independence-status', methods=['GET'])
def get_independence_status():
    """Check if ready to disable OpenAI"""
    try:
        from smart_bot_system import hidden_teacher
        from graduation_system import graduation_tracker
        
        can_disable = graduation_tracker.is_ready_for_openai_removal()
        
        return jsonify({
            'can_disable_openai': can_disable,
            'recommendation': hidden_teacher._get_graduation_recommendation() if hasattr(hidden_teacher, '_get_graduation_recommendation') else 'Continue using bots for learning',
            'next_steps': graduation_tracker._get_next_steps(can_disable),
            'status': 'success'
        })
        
    except ImportError:
        return jsonify({
            'can_disable_openai': False,
            'message': 'Graduation system not available',
            'status': 'error'
        }), 500

if __name__ == '__main__':
    logger.info("🚀 Starting J&A AI Custom ML Service...")
    logger.info(f"📊 Loaded {len(CUSTOM_BOTS)} custom bots")
    logger.info(f"🤖 OpenAI enhancement: {'Available' if OPENAI_AVAILABLE and os.getenv('OPENAI_API_KEY') else 'Disabled'}")
    logger.info(f"🧠 Training bot: {'Available' if TRAINING_BOT_AVAILABLE else 'Disabled'}")
    
    app.run(
        host='0.0.0.0', 
        port=int(os.getenv('PORT', 8000)), 
        debug=os.getenv('DEBUG', 'False').lower() == 'true'
    )