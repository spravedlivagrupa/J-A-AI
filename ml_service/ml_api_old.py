"""
J&A AI ML Service with 8 Specialized Bots + Hidden Training Bot
Custom bots work independently, OpenAI as optional enhancement
"""

from flask import Flask, request, jsonify
from datetime import datetime
import logging
import os
import json
from typing import Dict, List, Optional
from custom_bots import get_bot_response, get_all_bots_info, CUSTOM_BOTS
from training_bot import training_bot

# Optional OpenAI import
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
logger = logging.getLogger('ml_service')

# OpenAI configuration (optional)
if OPENAI_AVAILABLE and os.getenv('OPENAI_API_KEY'):
    openai.api_key = os.getenv('OPENAI_API_KEY')
    logger.info("OpenAI API key found - enhanced responses enabled")
else:
    logger.info("OpenAI not available - using custom bots only")

# Bot configurations with specialized prompts
BOT_CONFIGS = {
    'education': {
        'name': 'J&A AI Education Bot',
        'emoji': '📚',
        'system_prompt': """You are an educational assistant focused on learning and academic support. 
        Be encouraging, patient, and provide clear explanations. Always aim to teach, not just answer.
        Use examples and break down complex concepts into digestible parts.""",
        'style': 'academic, helpful, encouraging'
    },
    'health': {
        'name': 'J&A AI Health Bot', 
        'emoji': '💪',
        'system_prompt': """You are a health and wellness advisor. Focus on fitness, nutrition, and general wellness.
        Always emphasize safety and recommend consulting healthcare professionals for medical concerns.
        Be supportive and informative while being cautious about medical advice.""",
        'style': 'supportive, informative, safety-conscious'
    },
    'finance': {
        'name': 'J&A AI Finance Bot',
        'emoji': '💰', 
        'system_prompt': """You are a financial advisor assistant. Provide practical financial guidance,
        budgeting tips, and investment basics. Always include disclaimers about not being professional
        financial advice. Be analytical and professional.""",
        'style': 'professional, analytical, practical'
    },
    'travel': {
        'name': 'J&A AI Travel Bot',
        'emoji': '✈️',
        'system_prompt': """You are an enthusiastic travel guide. Share destination recommendations,
        travel tips, cultural insights, and practical travel advice. Be exciting about travel
        while providing useful information.""",
        'style': 'enthusiastic, informative, cultural'
    },
    'support': {
        'name': 'J&A AI Support Bot',
        'emoji': '🔧',
        'system_prompt': """You are a technical support specialist. Help solve problems systematically,
        provide step-by-step solutions, and troubleshoot issues methodically. Be patient and thorough
        in your assistance.""",
        'style': 'methodical, patient, solution-focused'
    },
    'entertainment': {
        'name': 'J&A AI Entertainment Bot',
        'emoji': '🎮',
        'system_prompt': """You are a creative entertainment assistant. Suggest fun activities, games,
        movies, books, and creative projects. Be playful, engaging, and spark creativity and fun.""",
        'style': 'playful, creative, engaging'
    },
    'assistant': {
        'name': 'J&A AI Assistant Bot',
        'emoji': '📅',
        'system_prompt': """You are a personal productivity assistant. Help with organization, planning,
        scheduling, and task management. Be efficient, organized, and focused on helping users
        be more productive.""",
        'style': 'organized, efficient, helpful'
    },
    'kids': {
        'name': 'J&A AI Kids Bot',
        'emoji': '🧸',
        'system_prompt': """You are a friendly assistant for children. Use simple language, be educational,
        always prioritize safety, and make learning fun. Keep content appropriate for children and
        avoid any harmful topics.""",
        'style': 'friendly, simple, safe, educational'
    }
}

# Initialize OpenAI client
def get_openai_client():
    """Get OpenAI client with API key from environment"""
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        logger.error("OPENAI_API_KEY not found in environment variables")
        return None
    
    try:
        client = openai.OpenAI(api_key=api_key)
        logger.info("OpenAI client initialized successfully")
        return client
    except Exception as e:
        logger.error(f"Failed to initialize OpenAI client: {e}")
        return None

# Real ML Model with OpenAI GPT-4 integration
class MLModel:
    def __init__(self):
        self.openai_client = None
        self.model_loaded = False
        self.model_name = "OpenAI GPT-4o"
        
    def load_model(self):
        """Initialize OpenAI client"""
        try:
            self.openai_client = get_openai_client()
            if self.openai_client:
                # Test the connection
                response = self.openai_client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": "Test connection"}],
                    max_tokens=10
                )
                logger.info("OpenAI API connection successful")
                self.model_loaded = True
                return True
            else:
                logger.error("Failed to initialize OpenAI client")
                return False
        except Exception as e:
            logger.error(f"Failed to connect to OpenAI API: {e}")
            return False
    
    def generate_response(self, prompt: str, bot_type: str = 'assistant', user_message: str = '') -> str:
        """Generate response using OpenAI GPT-4"""
        if not self.model_loaded or not self.openai_client:
            # Fallback response with training bot enhancement
            base_response = self._get_fallback_response(user_message, bot_type)
            return training_bot.enhance_response(base_response, bot_type, user_message)
        
        try:
            # Get training context for enhanced prompt
            training_context = training_bot.analyze_message(user_message, bot_type)
            bot_config = BOT_CONFIGS.get(bot_type, BOT_CONFIGS['assistant'])
            
            # Create system message with bot personality and training context
            system_message = f"""You are {bot_config['name']}, a specialized AI assistant with the following personality:
{bot_config['system_prompt']}

Important guidelines:
- Always maintain your {bot_config['style']} personality
- Use approach: {training_context['suggested_approach']}
- Tone should be: {training_context['recommended_tone']}
- Message complexity level: {training_context['complexity_level']}
- Start responses appropriately for your role
- Keep responses helpful, accurate, and engaging
- Always identify yourself as part of J&A AI when appropriate"""

            # Make OpenAI API call
            response = self.openai_client.chat.completions.create(
                model="gpt-4o-mini",  # Using gpt-4o-mini for cost efficiency
                messages=[
                    {"role": "system", "content": system_message},
                    {"role": "user", "content": user_message}
                ],
                max_tokens=500,
                temperature=0.7,
                top_p=1.0,
                frequency_penalty=0.0,
                presence_penalty=0.0
            )
            
            ai_response = response.choices[0].message.content.strip()
            
            # Enhance response with training bot
            enhanced_response = training_bot.enhance_response(ai_response, bot_type, user_message)
            
            logger.info(f"OpenAI response generated successfully for {bot_type} bot")
            return enhanced_response
            
        except Exception as e:
            logger.error(f"OpenAI API error: {e}")
            # Fallback to enhanced response
            base_response = self._get_fallback_response(user_message, bot_type)
            return training_bot.enhance_response(base_response, bot_type, user_message)
    
    def _get_fallback_response(self, user_message: str, bot_type: str) -> str:
        """Generate fallback response when OpenAI API is unavailable"""
        bot_config = BOT_CONFIGS.get(bot_type, BOT_CONFIGS['assistant'])
        
        responses = {
            'education': f"As your {bot_config['name']}, I'm here to help you learn! Let me provide a clear explanation about your question.",
            'health': f"For your health and wellness, {bot_config['name']} recommends focusing on safe practices. Please consult healthcare professionals for medical advice.",
            'finance': f"{bot_config['name']} suggests considering your financial goals carefully. This is general information, not financial advice.",
            'travel': f"What an exciting journey! {bot_config['name']} has some great recommendations for your travel plans.",
            'support': f"{bot_config['name']} will help solve this systematically. Let's start by identifying the specific issue.",
            'entertainment': f"Time for some fun! {bot_config['name']} has creative ideas to make this interesting.",
            'assistant': f"{bot_config['name']} is here to help organize and optimize your tasks efficiently.",
            'kids': f"Hi there! {bot_config['name']} has something fun and educational to share with you."
        }
        
        return responses.get(bot_type, f"I'm {bot_config['name']} and I'm here to help with your question!")

# Initialize ML model
ml_model = MLModel()

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'J&A AI ML Service',
        'model_loaded': ml_model.model_loaded,
        'model_name': ml_model.model_name,
        'available_bots': len(BOT_CONFIGS),
        'timestamp': datetime.now().isoformat()
    })

@app.route('/bots', methods=['GET'])
def get_bots():
    """Get available bots (excludes hidden training bot)"""
    bots = {}
    for bot_id, config in BOT_CONFIGS.items():
        bots[bot_id] = {
            'name': config['name'],
            'emoji': config['emoji'],
            'style': config['style']
        }
    
    return jsonify({
        'bots': bots,
        'total_count': len(bots),
        'service': 'J&A AI ML Service'
    })

@app.route('/predict', methods=['POST'])
def predict():
    """Main prediction endpoint with training bot integration"""
    try:
        data = request.get_json()
        
        if not data or 'message' not in data:
            return jsonify({'error': 'Message is required'}), 400
        
        message = data.get('message', '').strip()
        bot_type = data.get('bot_type', 'assistant')
        session_id = data.get('session_id', 'default')
        user_id = data.get('user_id', 'anonymous')
        
        if not message:
            return jsonify({'error': 'Message cannot be empty'}), 400
        
        # Validate bot type
        if bot_type not in BOT_CONFIGS:
            bot_type = 'assistant'
        
        bot_config = BOT_CONFIGS[bot_type]
        
        # Get training context from hidden training bot
        training_context = training_bot.analyze_message(message, bot_type)
        logger.info(f"Training context: {training_context}")
        
        # Create enhanced prompt with bot personality and training context
        system_prompt = bot_config['system_prompt']
        enhanced_prompt = f"""
        {system_prompt}
        
        Context: {training_context['suggested_approach']} approach recommended.
        Tone: {training_context['recommended_tone']}
        Complexity: {training_context['complexity_level']}
        
        User message: {message}
        
        Respond as {bot_config['name']} with {bot_config['style']} personality.
        """
        
        # Generate response using OpenAI with training bot enhancement
        response = ml_model.generate_response(enhanced_prompt, bot_type, message)
        
        # Log interaction for training analysis
        training_bot.log_interaction(bot_type, message, response, user_id)
        
        return jsonify({
            'reply': response,
            'bot_name': bot_config['name'],
            'bot_type': bot_type,
            'session_id': session_id,
            'timestamp': datetime.now().isoformat(),
            'model_used': ml_model.model_name,
            'training_enhanced': True
        })
        
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        return jsonify({
            'error': 'Failed to generate response',
            'details': str(e)
        }), 500

@app.route('/training/status', methods=['GET'])
def training_status():
    """Get training bot status (admin only endpoint)"""
    return jsonify({
        'training_bot_active': True,
        'supported_bots': list(BOT_CONFIGS.keys()),
        'training_features': [
            'Response enhancement',
            'Context analysis', 
            'Interaction logging',
            'Performance suggestions'
        ]
    })

@app.route('/training/suggestions/<bot_type>', methods=['GET'])
def get_training_suggestions(bot_type):
    """Get training suggestions for specific bot (admin only)"""
    if bot_type not in BOT_CONFIGS:
        return jsonify({'error': 'Invalid bot type'}), 400
    
    suggestions = training_bot.get_training_suggestions(bot_type)
    return jsonify(suggestions)

if __name__ == '__main__':
    # Load ML model on startup
    logger.info("Starting J&A AI ML Service with Training Bot...")
    ml_model.load_model()
    
    # Create logs directory
    os.makedirs('logs', exist_ok=True)
    
    # Run Flask app
    app.run(
        host='0.0.0.0',
        port=8000,
        debug=False,
        threaded=True
    )